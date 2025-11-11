import { NextRequest, NextResponse } from 'next/server'

/**
 * Vérifie si une date est un jour férié
 * Utilise l'API publique date.nager.at pour les jours fériés français
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const date = searchParams.get('date')
    const countryCode = searchParams.get('country') || 'FR' // Par défaut: France

    if (!date) {
      return NextResponse.json(
        { error: 'Date manquante' },
        { status: 400 }
      )
    }

    // Valider le format de la date
    const dateObj = new Date(date)
    if (isNaN(dateObj.getTime())) {
      return NextResponse.json(
        { error: 'Format de date invalide' },
        { status: 400 }
      )
    }

    const year = dateObj.getFullYear()
    const month = String(dateObj.getMonth() + 1).padStart(2, '0')
    const day = String(dateObj.getDate()).padStart(2, '0')
    const dateString = `${year}-${month}-${day}`

    // Appeler l'API publique des jours fériés
    // Documentation: https://date.nager.at/Api
    const apiUrl = `https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`
    
    console.log(`🔍 [HOLIDAYS] Vérification des jours fériés pour ${dateString} (${countryCode})`)

    const response = await fetch(apiUrl, {
      headers: {
        'Accept': 'application/json',
      },
    })

    if (!response.ok) {
      console.error('❌ [HOLIDAYS] Erreur API:', response.status)
      // Si l'API échoue, on retourne simplement que ce n'est pas un jour férié
      return NextResponse.json({
        isHoliday: false,
        holidayName: null,
        date: dateString,
      })
    }

    const holidays = await response.json()
    
    // Chercher si la date correspond à un jour férié
    const holiday = holidays.find((h: any) => h.date === dateString)

    if (holiday) {
      console.log(`✅ [HOLIDAYS] Jour férié trouvé: ${holiday.name}`)
      return NextResponse.json({
        isHoliday: true,
        holidayName: holiday.name,
        date: dateString,
        localName: holiday.localName,
        countryCode: holiday.countryCode,
      })
    }

    // Vérifier aussi si c'est un weekend (samedi ou dimanche)
    const dayOfWeek = dateObj.getDay()
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6

    return NextResponse.json({
      isHoliday: false,
      holidayName: null,
      date: dateString,
      isWeekend: isWeekend,
    })
  } catch (error) {
    console.error('❌ [HOLIDAYS] Erreur:', error)
    // En cas d'erreur, on retourne que ce n'est pas un jour férié pour ne pas bloquer l'utilisateur
    return NextResponse.json({
      isHoliday: false,
      holidayName: null,
      error: error instanceof Error ? error.message : 'Erreur inconnue',
    })
  }
}

