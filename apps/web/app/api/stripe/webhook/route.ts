import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { prisma } from '@repo/db';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature');

    if (!signature) {
      return NextResponse.json({ error: 'No signature' }, { status: 400 });
    }

    // Verify webhook signature
    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    // Handle different event types
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutCompleted(session);
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const sessionToken = session.metadata?.sessionToken;
  const interviewId = session.metadata?.interviewId;
  const minutes = parseInt(session.metadata?.minutes || '15');
  const isAddTime = session.metadata?.isAddTime === 'true';

  if (!sessionToken && !interviewId) {
    console.error('No sessionToken or interviewId in metadata');
    return;
  }

  try {
    // Find the interview session
    const interviewSession = await prisma.interviewSession.findFirst({
      where: interviewId
        ? { id: interviewId }
        : { sessionToken: sessionToken! },
    });

    if (!interviewSession) {
      console.error('Interview session not found:', {
        sessionToken,
        interviewId,
      });
      return;
    }

    if (isAddTime) {
      // Adding time to existing session
      const currentExpiry = interviewSession.expiresAt
        ? new Date(interviewSession.expiresAt)
        : new Date();

      const newExpiry = new Date(currentExpiry.getTime() + minutes * 60000);

      await prisma.interviewSession.update({
        where: { id: interviewSession.id },
        data: {
          minutesPurchased: interviewSession.minutesPurchased + minutes,
          expiresAt: newExpiry,
        },
      });

      console.log(`Added ${minutes} minutes to session ${interviewSession.id}`);
    } else {
      // New session payment
      await prisma.interviewSession.update({
        where: { id: interviewSession.id },
        data: {
          status: 'PAID',
          paymentId: session.payment_intent as string,
        },
      });

      console.log(`Session ${interviewSession.id} marked as PAID`);
    }

    // Update payment record
    await prisma.payment.updateMany({
      where: { stripeSessionId: session.id },
      data: {
        status: 'succeeded',
        stripePaymentIntentId: session.payment_intent as string,
      },
    });
  } catch (error) {
    console.error('Error handling checkout completed:', error);
    throw error;
  }
}
