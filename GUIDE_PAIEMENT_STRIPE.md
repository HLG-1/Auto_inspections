# 🚀 Guide : Activer le Paiement en Ligne avec Stripe

## 📝 Étapes à Suivre

### Étape 1 : Créer un Compte Stripe

1. Allez sur https://stripe.com
2. Cliquez sur **"Créer un compte"** ou **"S'inscrire"**
3. Remplissez le formulaire (email, mot de passe, etc.)
4. Confirmez votre email

### Étape 2 : Obtenir vos Clés API

1. Connectez-vous à votre [Dashboard Stripe](https://dashboard.stripe.com)
2. Dans le menu de gauche, cliquez sur **"Developers"** (Développeurs)
3. Cliquez sur **"API keys"** (Clés API)
4. Vous verrez deux clés :
   - **Publishable key** (commence par `pk_test_...`) - Clé publique
   - **Secret key** (commence par `sk_test_...`) - Clé secrète ⚠️

5. **Copiez les deux clés** (cliquez sur "Reveal test key" pour voir la clé secrète)

### Étape 3 : Configurer les Clés dans votre Projet

1. Allez dans le dossier `Auto_inspection/`
2. Créez un fichier nommé `.env.local` (s'il n'existe pas déjà)
3. Ajoutez ces lignes dans le fichier :

```env
# Stripe Configuration
STRIPE_SECRET_KEY="sk_test_votre_clé_secrète_ici"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_votre_clé_publique_ici"
```

**Exemple :**
```env
STRIPE_SECRET_KEY="sk_test_51AbCdEfGhIjKlMnOpQrStUvWxYz1234567890"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_51AbCdEfGhIjKlMnOpQrStUvWxYz1234567890"
```

⚠️ **IMPORTANT** : 
- Remplacez `votre_clé_secrète_ici` par votre vraie clé secrète Stripe
- Remplacez `votre_clé_publique_ici` par votre vraie clé publique Stripe
- Ne partagez JAMAIS ces clés publiquement
- Le fichier `.env.local` ne doit PAS être commité dans Git

### Étape 4 : Redémarrer le Serveur

1. Arrêtez votre serveur Next.js (Ctrl+C dans le terminal)
2. Redémarrez-le :

```bash
npm run dev
```

### Étape 5 : Tester le Paiement

1. Allez sur votre application : http://localhost:3000
2. Connectez-vous à votre compte
3. Allez dans **"Payment"** (Paiement)
4. Sélectionnez un rendez-vous
5. Utilisez une **carte de test Stripe** :

#### Carte de Test (Succès) :
- **Numéro** : `4242 4242 4242 4242`
- **Date d'expiration** : `12/34` (ou toute date future)
- **CVV** : `123` (ou n'importe quel 3 chiffres)
- **Code postal** : `75001` (ou n'importe quel code postal)

6. Cliquez sur **"Payer"**
7. Le paiement devrait être traité avec succès ! ✅

## 🧪 Autres Cartes de Test Stripe

### Carte qui échoue :
- **Numéro** : `4000 0000 0000 0002`

### Carte avec 3D Secure :
- **Numéro** : `4000 0025 0000 3155`

## ✅ Vérification

Si tout fonctionne :
- ✅ Le formulaire affiche les champs Stripe sécurisés
- ✅ Vous pouvez entrer les informations de carte
- ✅ Le paiement est traité et confirmé
- ✅ Le rendez-vous est marqué comme "Confirmé"
- ✅ Vous voyez la page de succès

## ❌ Si ça ne fonctionne pas

1. **Vérifiez les clés** : Assurez-vous que les clés sont correctement copiées dans `.env.local`
2. **Redémarrez le serveur** : Après avoir ajouté les clés, redémarrez toujours le serveur
3. **Vérifiez la console** : Ouvrez la console du navigateur (F12) pour voir les erreurs
4. **Vérifiez les logs** : Regardez les logs du serveur pour les erreurs

## 🔄 Mode Production

Quand vous êtes prêt pour la production :

1. Dans Stripe Dashboard, passez en mode **"Live"** (en haut à droite)
2. Copiez les nouvelles clés **Live** (commencent par `sk_live_` et `pk_live_`)
3. Remplacez les clés de test par les clés Live dans `.env.local`
4. Redémarrez le serveur

⚠️ **Attention** : En mode Live, les paiements sont réels et les fonds sont débités !

## 📞 Besoin d'Aide ?

- Documentation Stripe : https://stripe.com/docs
- Support Stripe : https://support.stripe.com
- Vérifiez le fichier `STRIPE_SETUP.md` pour plus de détails

