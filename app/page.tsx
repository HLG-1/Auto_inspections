import { Button } from "@/components/ui/button"
import { Car, CheckCircle, Clock, Shield, Phone, Mail, MapPin, Wrench, FileCheck, Calendar } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <nav className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-red-600">CTO84</h1>
          <div className="flex gap-6 items-center">
            <a href="#accueil" className="text-sm font-medium hover:text-red-600 transition-colors">
              Accueil
            </a>
            <a href="#rendez-vous" className="text-sm font-medium hover:text-red-600 transition-colors">
              Rendez-vous
            </a>
            <a href="#tarifs" className="text-sm font-medium hover:text-red-600 transition-colors">
              Tarifs
            </a>
            <a href="#services" className="text-sm font-medium hover:text-red-600 transition-colors">
              Services
            </a>
            <a href="#contact" className="text-sm font-medium hover:text-red-600 transition-colors">
              Contact
            </a>
            <div className="flex gap-3 ml-4">
              <Button variant="ghost" size="sm" asChild>
                <a href="/login">Connexion</a>
              </Button>
              <Button size="sm" className="bg-red-600 hover:bg-red-700" asChild>
                <a href="/signup">S'inscrire</a>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-4">
        <section
          id="accueil"
          className="py-24 scroll-mt-20 relative rounded-2xl overflow-hidden my-8"
          style={{
            backgroundImage: "url('/modern-automotive-inspection-center-with-cars-and-.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/70 to-black/50" />
          <div className="relative z-10 text-center mb-16">
            <h2 className="text-5xl font-bold mb-4 text-balance text-white">Contrôle Technique Professionnel</h2>
            <p className="text-xl text-white/90 mb-8 text-balance">
              Inspections rapides, fiables et certifiées avec certificats numériques
            </p>
            <div className="flex gap-4 justify-center">
              <Button size="lg" className="bg-red-600 hover:bg-red-700" asChild>
                <a href="#rendez-vous">Prendre Rendez-vous</a>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="bg-white/10 text-white border-white hover:bg-white/20"
                asChild
              >
                <a href="/login">Se Connecter</a>
              </Button>
            </div>
          </div>

          <div className="relative z-10 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div className="text-center bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600 mx-auto mb-4">
                <Clock className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-semibold mb-2 text-white">Réservation Rapide</h3>
              <p className="text-sm text-white/80">
                Planifiez votre inspection en quelques minutes avec notre système en ligne
              </p>
            </div>

            <div className="text-center bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600 mx-auto mb-4">
                <Shield className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-semibold mb-2 text-white">Techniciens Certifiés</h3>
              <p className="text-sm text-white/80">
                Toutes les inspections effectuées par des professionnels qualifiés
              </p>
            </div>

            <div className="text-center bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600 mx-auto mb-4">
                <CheckCircle className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-semibold mb-2 text-white">Certificats Numériques</h3>
              <p className="text-sm text-white/80">Accès instantané à vos certificats et rapports d'inspection</p>
            </div>

            <div className="text-center bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600 mx-auto mb-4">
                <Car className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-semibold mb-2 text-white">Tous Types de Véhicules</h3>
              <p className="text-sm text-white/80">Nous inspectons voitures, motos, camions et véhicules commerciaux</p>
            </div>
          </div>
        </section>

        <section id="rendez-vous" className="py-16 scroll-mt-20">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Prendre Rendez-vous</h2>
            <p className="text-lg text-muted-foreground">Réservez votre contrôle technique en 3 étapes simples</p>
          </div>

          <div className="grid gap-8 md:grid-cols-3 max-w-4xl mx-auto">
            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white font-bold text-xl mb-4">
                1
              </div>
              <h3 className="font-semibold text-lg mb-2">Créez un Compte</h3>
              <p className="text-sm text-muted-foreground">
                Inscrivez-vous gratuitement en quelques secondes avec votre email
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white font-bold text-xl mb-4">
                2
              </div>
              <h3 className="font-semibold text-lg mb-2">Choisissez une Date</h3>
              <p className="text-sm text-muted-foreground">
                Sélectionnez le créneau qui vous convient parmi nos disponibilités
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white font-bold text-xl mb-4">
                3
              </div>
              <h3 className="font-semibold text-lg mb-2">Confirmez</h3>
              <p className="text-sm text-muted-foreground">
                Recevez votre confirmation par email et préparez votre véhicule
              </p>
            </div>
          </div>

          <div className="text-center mt-8">
            <Button size="lg" className="bg-red-600 hover:bg-red-700" asChild>
              <a href="/signup">
                <Calendar className="mr-2 h-5 w-5" />
                Réserver Maintenant
              </a>
            </Button>
          </div>
        </section>

        <section id="tarifs" className="py-16 scroll-mt-20 bg-white/50 -mx-4 px-4">
          <div className="container mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold mb-4">Nos Tarifs</h2>
              <p className="text-lg text-muted-foreground">
                Des prix transparents et compétitifs pour tous types de véhicules
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3 max-w-5xl mx-auto">
              <div className="bg-white rounded-lg p-8 shadow-sm border hover:shadow-md transition-shadow">
                <div className="text-center">
                  <Car className="h-12 w-12 text-red-600 mx-auto mb-4" />
                  <h3 className="font-bold text-xl mb-2">Véhicule Léger</h3>
                  <div className="text-4xl font-bold text-red-600 mb-4">45€</div>
                  <ul className="text-sm text-muted-foreground space-y-2 text-left">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <span>Voitures particulières</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <span>Contrôle complet (130 points)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <span>Certificat numérique immédiat</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <span>Durée: 30-45 minutes</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="bg-white rounded-lg p-8 shadow-md border-2 border-red-600 relative hover:shadow-lg transition-shadow">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-red-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
                  Populaire
                </div>
                <div className="text-center">
                  <Wrench className="h-12 w-12 text-red-600 mx-auto mb-4" />
                  <h3 className="font-bold text-xl mb-2">Utilitaire</h3>
                  <div className="text-4xl font-bold text-red-600 mb-4">65€</div>
                  <ul className="text-sm text-muted-foreground space-y-2 text-left">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <span>Véhicules utilitaires légers</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <span>Contrôle renforcé (150 points)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <span>Certificat numérique immédiat</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <span>Durée: 45-60 minutes</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="bg-white rounded-lg p-8 shadow-sm border hover:shadow-md transition-shadow">
                <div className="text-center">
                  <FileCheck className="h-12 w-12 text-red-600 mx-auto mb-4" />
                  <h3 className="font-bold text-xl mb-2">Contre-Visite</h3>
                  <div className="text-4xl font-bold text-red-600 mb-4">25€</div>
                  <ul className="text-sm text-muted-foreground space-y-2 text-left">
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <span>Tous types de véhicules</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <span>Vérification des réparations</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <span>Certificat de conformité</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-red-600 mt-0.5 flex-shrink-0" />
                      <span>Durée: 15-20 minutes</span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="py-16 scroll-mt-20">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold mb-4">Nos Services</h2>
            <p className="text-lg text-muted-foreground">Un contrôle technique complet et professionnel</p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <Shield className="h-10 w-10 text-red-600 mb-4" />
              <h3 className="font-semibold text-lg mb-2">Contrôle de Sécurité</h3>
              <p className="text-sm text-muted-foreground">
                Vérification complète des systèmes de freinage, direction, suspension et éclairage
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <Wrench className="h-10 w-10 text-red-600 mb-4" />
              <h3 className="font-semibold text-lg mb-2">Diagnostic Mécanique</h3>
              <p className="text-sm text-muted-foreground">
                Inspection du moteur, transmission, échappement et systèmes de refroidissement
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <Car className="h-10 w-10 text-red-600 mb-4" />
              <h3 className="font-semibold text-lg mb-2">Contrôle Carrosserie</h3>
              <p className="text-sm text-muted-foreground">
                Examen de la structure, châssis, portes, vitres et éléments de carrosserie
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <CheckCircle className="h-10 w-10 text-red-600 mb-4" />
              <h3 className="font-semibold text-lg mb-2">Test Pollution</h3>
              <p className="text-sm text-muted-foreground">
                Mesure des émissions polluantes et vérification des normes environnementales
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <FileCheck className="h-10 w-10 text-red-600 mb-4" />
              <h3 className="font-semibold text-lg mb-2">Rapport Détaillé</h3>
              <p className="text-sm text-muted-foreground">
                Rapport complet avec photos des défauts et recommandations de réparation
              </p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm border">
              <Clock className="h-10 w-10 text-red-600 mb-4" />
              <h3 className="font-semibold text-lg mb-2">Service Rapide</h3>
              <p className="text-sm text-muted-foreground">
                Inspection complète en moins d'une heure avec résultats immédiats
              </p>
            </div>
          </div>
        </section>

        <section id="contact" className="py-16 scroll-mt-20 bg-white/50 -mx-4 px-4">
          <div className="container mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold mb-4">Contactez-nous</h2>
              <p className="text-lg text-muted-foreground">
                Notre équipe est à votre disposition pour répondre à vos questions
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto">
              <div className="bg-white rounded-lg p-8 shadow-sm border">
                <h3 className="font-semibold text-xl mb-6">Informations de Contact</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600/10 flex-shrink-0">
                      <Phone className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <div className="font-medium">Téléphone</div>
                      <div className="text-sm text-muted-foreground">+33 1 23 45 67 89</div>
                      <div className="text-xs text-muted-foreground mt-1">Lun-Ven: 8h-18h, Sam: 8h-12h</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600/10 flex-shrink-0">
                      <Mail className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <div className="font-medium">Email</div>
                      <div className="text-sm text-muted-foreground">contact@cto84.fr</div>
                      <div className="text-xs text-muted-foreground mt-1">Réponse sous 24h</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600/10 flex-shrink-0">
                      <MapPin className="h-5 w-5 text-red-600" />
                    </div>
                    <div>
                      <div className="font-medium">Adresse</div>
                      <div className="text-sm text-muted-foreground">
                        123 Avenue de la République
                        <br />
                        84000 Avignon, France
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg p-8 shadow-sm border">
                <h3 className="font-semibold text-xl mb-6">Envoyez-nous un Message</h3>
                <form className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Nom</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-red-600"
                      placeholder="Votre nom"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Email</label>
                    <input
                      type="email"
                      className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-red-600"
                      placeholder="votre@email.fr"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1.5 block">Message</label>
                    <textarea
                      rows={4}
                      className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-red-600 resize-none"
                      placeholder="Votre message..."
                    />
                  </div>
                  <Button type="submit" className="w-full bg-red-600 hover:bg-red-700">
                    Envoyer le Message
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </section>

        <footer className="py-8 border-t mt-16">
          <div className="text-center text-sm text-muted-foreground">
            <p>© 2025 CTO84. Tous droits réservés.</p>
            <p className="mt-2">Centre agréé par l'État - Certification ISO 9001</p>
          </div>
        </footer>
      </main>
    </div>
  )
}
