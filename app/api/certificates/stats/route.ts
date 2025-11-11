import { NextResponse } from 'next/server'
import db from '@/lib/db'

export async function GET() {
  try {
    const [
      total,
      valid,
      expired,
      pending
    ] = await Promise.all([
      // Compte total des certificats
      db.certificate.count(),
      
      // Certificats valides (non expirés et approuvés)
      db.certificate.count({
        where: {
          status: 'APPROVED',
          expiresAt: {
            gte: new Date()
          }
        }
      }),
      
      // Certificats expirés
      db.certificate.count({
        where: {
          expiresAt: {
            lt: new Date()
          }
        }
      }),
      
      // Certificats en attente
      db.certificate.count({
        where: {
          status: 'PENDING'
        }
      })
    ])

    return NextResponse.json({
      total,
      valid,
      expired,
      pending
    })
  } catch (error) {
    console.error('Error fetching certificate stats:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
