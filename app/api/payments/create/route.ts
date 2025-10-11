import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const { appointmentId, amount, paymentMethod } = await request.json()

    // TODO: Integrate with Stripe Payment Intent API
    // const paymentIntent = await stripe.paymentIntents.create({
    //   amount: amount * 100, // Convert to cents
    //   currency: 'usd',
    //   metadata: { appointmentId }
    // })

    // Mock payment creation
    const payment = {
      id: Date.now().toString(),
      appointmentId,
      amount,
      currency: "USD",
      status: "pending",
      paymentMethod,
      createdAt: new Date(),
    }

    return NextResponse.json({ payment })
  } catch (error) {
    return NextResponse.json({ error: "Failed to create payment" }, { status: 500 })
  }
}
