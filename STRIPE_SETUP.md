# Configuration Stripe pour les Paiements

## 📋 Prérequis

1. Créer un compte Stripe sur https://stripe.com
2. Obtenir vos clés API depuis le Dashboard Stripe

## 🔑 Configuration

### 1. Obtenir vos clés Stripe

1. Connectez-vous à votre [Dashboard Stripe](https://dashboard.stripe.com)
2. Allez dans **Developers** > **API keys**
3. Copiez votre **Secret key** (commence par `sk_test_` pour le mode test)
4. Copiez votre **Publishable key** (commence par `pk_test_` pour le mode test)

### 2. Configurer les variables d'environnement

Créez un fichier `.env.local` à la racine du projet `Auto_inspection/` et ajoutez :

```env
# Stripe Keys
STRIPE_SECRET_KEY="sk_test_votre_clé_secrète_ici"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_votre_clé_publique_ici"
```

⚠️ **Important** : 
- Ne commitez JAMAIS ces clés dans Git
- Utilisez `sk_test_` et `pk_test_` pour le développement/test
- Utilisez `sk_live_` et `pk_live_` pour la production

### 3. Redémarrer le serveur

Après avoir ajouté les clés, redémarrez votre serveur Next.js :

```bash
npm run dev
```

## 🧪 Mode Test

Stripe fournit des cartes de test pour tester les paiements :

### Cartes de test qui fonctionnent :
- **Succès** : `4242 4242 4242 4242`
- **Échec** : `4000 0000 0000 0002`
- **3D Secure requis** : `4000 0025 0000 3155`

### Informations de test :
- **Date d'expiration** : N'importe quelle date future (ex: `12/34`)
- **CVV** : N'importe quel 3 chiffres (ex: `123`)
- **Code postal** : N'importe quel code postal valide

## 🔄 Mode Production

Quand vous êtes prêt pour la production :

1. Passez en mode **Live** dans le Dashboard Stripe
2. Remplacez les clés de test par les clés de production
3. Configurez les webhooks pour les notifications de paiement
4. Testez avec de vraies petites transactions d'abord

## 📚 Documentation

- [Documentation Stripe](https://stripe.com/docs)
- [Stripe Elements](https://stripe.com/docs/stripe-js/react)
- [Payment Intents](https://stripe.com/docs/payments/payment-intents)

## 🆘 Support

Si vous rencontrez des problèmes :
1. Vérifiez que les clés sont correctement configurées
2. Vérifiez les logs du serveur pour les erreurs
3. Consultez la [documentation Stripe](https://stripe.com/docs)

