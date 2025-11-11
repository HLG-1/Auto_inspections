# 📚 Documentation des Microservices - Auto Inspection

## 🏗️ Architecture Générale

L'application **Auto Inspection** est construite avec une architecture microservices, où chaque service gère un domaine fonctionnel spécifique. L'application principale est une application Next.js qui communique avec les microservices via des API REST.

---

## 🎯 Application Principale (Frontend + Backend API)

### **Next.js Application** (Port 3000)

**Rôle** : Application web principale qui sert de frontend et d'API Gateway

**Technologies utilisées** :
- **Framework** : Next.js 15.2.4 (React 18.3.1)
- **Langage** : TypeScript 5.9.3
- **Styling** : Tailwind CSS 4.1.9
- **UI Components** : Radix UI, shadcn/ui
- **ORM** : Prisma (pour la base de données principale)
- **Base de données** : PostgreSQL (via Prisma)
- **Paiement** : Stripe (stripe 19.3.0, @stripe/stripe-js, @stripe/react-stripe-js)
- **Authentification** : JWT (jsonwebtoken)
- **Validation** : Zod, React Hook Form
- **Date/Time** : date-fns
- **Icons** : Lucide React

**Fonctionnalités** :
- Interface utilisateur pour clients et techniciens
- Gestion des rendez-vous
- Formulaire d'inspection
- Génération de certificats PDF
- Paiements en ligne (Stripe)
- Upload et traitement OCR des cartes grises
- Dashboard avec statistiques

---

## 🔧 Microservices (Backend)

Tous les microservices utilisent :
- **Framework** : FastAPI (Python)
- **Serveur ASGI** : Uvicorn
- **Base de données** : PostgreSQL (via SQLAlchemy)
- **ORM** : SQLAlchemy
- **Validation** : Pydantic
- **Documentation** : Swagger UI automatique (FastAPI)

---

### 1. 🔐 **Microservice User** (Port 8000)

**Rôle** : Gestion des utilisateurs et authentification

**Fonctionnalités** :
- Création de comptes utilisateurs
- Authentification (login)
- Génération de tokens JWT
- Gestion des rôles (client, technician/inspector, admin)
- Hashage des mots de passe (bcrypt)

**Technologies spécifiques** :
- **Python** : 3.11
- **Authentification** : python-jose (JWT), passlib[bcrypt] (hashage)
- **Base de données** : SQLAlchemy + PostgreSQL
- **CORS** : FastAPI CORSMiddleware

**Endpoints principaux** :
- `POST /users/` - Créer un utilisateur
- `POST /users/login` - Se connecter
- `GET /health` - Health check

**Port** : 8000

---

### 2. 🚗 **Microservice Vehicle** (Port 8001)

**Rôle** : Gestion des véhicules

**Fonctionnalités** :
- Création et gestion des véhicules
- Association véhicule-utilisateur
- Historique des véhicules

**Technologies spécifiques** :
- **Python** : 3.11
- **Migrations** : Alembic (optionnel)
- **Base de données** : SQLAlchemy + PostgreSQL
- **CORS** : FastAPI CORSMiddleware

**Endpoints principaux** :
- `POST /vehicles/` - Créer un véhicule
- `GET /vehicles/` - Lister les véhicules
- `GET /vehicles/{id}` - Obtenir un véhicule
- `PUT /vehicles/{id}` - Mettre à jour un véhicule
- `DELETE /vehicles/{id}` - Supprimer un véhicule

**Port** : 8001

---

### 3. 📅 **Microservice Appointment** (Port 8002)

**Rôle** : Gestion des rendez-vous d'inspection

**Fonctionnalités** :
- Création de rendez-vous
- Gestion des disponibilités
- Statuts des rendez-vous (pending, confirmed, completed, cancelled)
- Filtrage par date et utilisateur

**Technologies spécifiques** :
- **Python** : 3.11
- **Base de données** : SQLAlchemy + PostgreSQL

**Endpoints principaux** :
- `POST /appointments/` - Créer un rendez-vous
- `GET /appointments/` - Lister les rendez-vous
- `GET /appointments/{id}` - Obtenir un rendez-vous
- `PUT /appointments/{id}` - Mettre à jour un rendez-vous
- `DELETE /appointments/{id}` - Supprimer un rendez-vous

**Port** : 8002

---

### 4. 🔍 **Microservice Inspection** (Port 8003)

**Rôle** : Gestion des inspections de véhicules

**Fonctionnalités** :
- Création d'inspections
- Enregistrement des résultats d'inspection
- Association avec les rendez-vous
- Gestion des défauts détectés

**Technologies spécifiques** :
- **Python** : 3.11
- **Base de données** : SQLAlchemy + PostgreSQL
- **Migrations** : Alembic (optionnel)

**Endpoints principaux** :
- `POST /inspections/` - Créer une inspection
- `GET /inspections/` - Lister les inspections
- `GET /inspections/{id}` - Obtenir une inspection
- `PUT /inspections/{id}` - Mettre à jour une inspection

**Port** : 8003

---

### 5. 📄 **Microservice Certificate** (Port non défini dans docker-compose)

**Rôle** : Gestion des certificats d'inspection

**Fonctionnalités** :
- Génération de certificats
- Stockage des certificats PDF
- Association certificat-inspection
- Gestion des dates d'expiration

**Technologies spécifiques** :
- **Python** : 3.11
- **Base de données** : SQLAlchemy + PostgreSQL

**Endpoints principaux** :
- `POST /certificates/` - Créer un certificat
- `GET /certificates/` - Lister les certificats
- `GET /certificates/{id}` - Obtenir un certificat
- `GET /certificates/{id}/pdf` - Télécharger le PDF

**Port** : Non exposé dans docker-compose (utilisé en interne)

---

### 6. ⚠️ **Microservice Defect** (Port non défini dans docker-compose)

**Rôle** : Gestion des défauts détectés lors des inspections

**Fonctionnalités** :
- Enregistrement des défauts
- Catégorisation (sévérité, type)
- Association avec les inspections
- Stockage d'images de défauts

**Technologies spécifiques** :
- **Python** : 3.11
- **Base de données** : SQLAlchemy + PostgreSQL

**Endpoints principaux** :
- `POST /defects/` - Créer un défaut
- `GET /defects/` - Lister les défauts
- `GET /defects/{id}` - Obtenir un défaut
- `PUT /defects/{id}` - Mettre à jour un défaut
- `DELETE /defects/{id}` - Supprimer un défaut

**Port** : Non exposé dans docker-compose (utilisé en interne)

---

### 7. 💳 **Microservice Payment** (Port non défini dans docker-compose)

**Rôle** : Gestion des paiements (actuellement utilisé comme backup, principalement géré par Next.js + Stripe)

**Fonctionnalités** :
- Enregistrement des transactions
- Association avec les rendez-vous
- Statuts de paiement
- Intégration avec Stripe (via Next.js)

**Technologies spécifiques** :
- **Python** : 3.11
- **Base de données** : SQLAlchemy + PostgreSQL

**Endpoints principaux** :
- `POST /payments/` - Créer un paiement
- `GET /payments/` - Lister les paiements
- `GET /payments/{id}` - Obtenir un paiement

**Port** : Non exposé dans docker-compose (utilisé en interne)

**Note** : Le paiement est principalement géré par l'API Next.js (`/api/payments/*`) qui utilise directement Stripe.

---

### 8. 📸 **Microservice OCR** (Port 8008)

**Rôle** : Traitement OCR (Optical Character Recognition) des cartes grises

**Fonctionnalités** :
- Extraction de texte depuis images/PDF de cartes grises
- Parsing des données extraites (numéro d'immatriculation, VIN, marque, modèle, etc.)
- Préprocessing d'images pour améliorer la qualité OCR
- Support PDF et images (JPG, PNG)
- Sauvegarde des données extraites dans la base de données

**Technologies spécifiques** :
- **Python** : 3.11
- **OCR Engine** : EasyOCR 1.7.2
- **Computer Vision** : OpenCV (opencv-python-headless 4.12.0.88)
- **Machine Learning** : PyTorch 2.4.1+cpu, torchvision 0.19.1+cpu
- **Image Processing** : Pillow, scikit-image, scipy
- **PDF Processing** : pdf2image, poppler-utils
- **HTTP Requests** : requests
- **Base de données** : SQLAlchemy + PostgreSQL

**Dépendances système** :
- libgl1, libglib2.0-0 (pour OpenCV)
- poppler-utils (pour conversion PDF)

**Endpoints principaux** :
- `POST /ocr/` - Traiter une carte grise
- `GET /health` - Health check

**Port** : 8008

**Processus OCR** :
1. Téléchargement de l'image/PDF depuis l'URL
2. Conversion PDF → Image (si nécessaire)
3. Préprocessing (grayscale, thresholding, denoising)
4. Extraction de texte avec EasyOCR
5. Parsing des données avec expressions régulières
6. Sauvegarde dans la base de données

---

### 9. 💬 **Microservice Chat** (Port non défini dans docker-compose)

**Rôle** : Gestion du support chat (non implémenté actuellement)

**Fonctionnalités** :
- Messages entre clients et support
- Historique des conversations

**Technologies spécifiques** :
- **Python** : 3.11
- **Base de données** : SQLAlchemy + PostgreSQL

**Endpoints principaux** :
- `POST /chat/` - Envoyer un message
- `GET /chat/` - Obtenir les messages

**Port** : Non exposé dans docker-compose (utilisé en interne)

**Note** : Actuellement non utilisé dans l'application principale.

---

### 10. ⚙️ **Microservice Settings** (Port non défini dans docker-compose)

**Rôle** : Gestion des paramètres de l'application

**Fonctionnalités** :
- Paramètres utilisateur
- Configuration de l'application
- Préférences

**Technologies spécifiques** :
- **Python** : 3.11
- **Base de données** : SQLAlchemy + PostgreSQL

**Endpoints principaux** :
- `GET /settings/` - Obtenir les paramètres
- `PUT /settings/` - Mettre à jour les paramètres

**Port** : Non exposé dans docker-compose (utilisé en interne)

**Note** : Actuellement non utilisé dans l'application principale.

---

## 🗄️ Infrastructure

### **PostgreSQL Database** (Port 5433)

**Rôle** : Base de données principale partagée par tous les services

**Technologies** :
- **SGBD** : PostgreSQL 15-alpine
- **ORM** : SQLAlchemy (Python), Prisma (Node.js/TypeScript)

**Schémas** :
- `users` - Utilisateurs
- `appointments` - Rendez-vous
- `inspections` - Inspections
- `defects` - Défauts
- `certificates` - Certificats
- `payments` - Paiements
- `ocr_uploads` - Données OCR extraites

**Port** : 5433 (exposé), 5432 (interne)

---

### **Adminer** (Port 8080)

**Rôle** : Interface d'administration pour PostgreSQL

**Technologies** :
- **Image Docker** : adminer (PHP-based)

**Accès** : http://localhost:8080

---

## 🔄 Communication entre Services

### Architecture de Communication

```
┌─────────────────┐
│   Next.js App   │ (Port 3000)
│  (Frontend +    │
│   API Gateway)  │
└────────┬────────┘
         │
         ├─── HTTP REST ───┐
         │                  │
         ▼                  ▼
┌─────────────────┐  ┌─────────────────┐
│  User Service   │  │  OCR Service    │
│   (Port 8000)   │  │   (Port 8008)   │
└─────────────────┘  └─────────────────┘
         │                  │
         └────────┬─────────┘
                  │
                  ▼
         ┌─────────────────┐
         │   PostgreSQL     │
         │   (Port 5433)    │
         └─────────────────┘
```

### Protocole de Communication

- **Format** : JSON (REST API)
- **Méthodes HTTP** : GET, POST, PUT, DELETE
- **Authentification** : JWT (pour certains endpoints)
- **Documentation** : Swagger UI automatique (FastAPI)

---

## 🛠️ Outils de Développement

### **Docker & Docker Compose**

**Rôle** : Containerisation et orchestration des services

**Configuration** :
- `docker-compose.yml` - Définition de tous les services
- `Dockerfile` (par microservice) - Image Docker de chaque service

**Commandes principales** :
```bash
docker-compose up -d          # Démarrer tous les services
docker-compose logs -f        # Voir les logs
docker-compose down           # Arrêter tous les services
```

---

## 📦 Technologies par Catégorie

### **Frontend**
- Next.js 15.2.4
- React 18.3.1
- TypeScript 5.9.3
- Tailwind CSS 4.1.9
- Radix UI / shadcn/ui
- React Hook Form
- Zod (validation)

### **Backend (Microservices)**
- Python 3.11
- FastAPI
- Uvicorn
- SQLAlchemy
- Pydantic

### **Base de données**
- PostgreSQL 15
- Prisma (ORM pour Next.js)
- SQLAlchemy (ORM pour Python)

### **Paiement**
- Stripe API
- @stripe/stripe-js
- @stripe/react-stripe-js

### **OCR & Computer Vision**
- EasyOCR 1.7.2
- PyTorch 2.4.1 (CPU)
- OpenCV (opencv-python-headless)
- Pillow
- pdf2image
- scikit-image
- scipy

### **Authentification**
- JWT (python-jose, jsonwebtoken)
- bcrypt (passlib)

### **Containerisation**
- Docker
- Docker Compose

---

## 🌐 Ports Utilisés

| Service | Port | Description |
|---------|------|-------------|
| Next.js App | 3000 | Application principale |
| User Service | 8000 | Service utilisateur |
| Vehicle Service | 8001 | Service véhicule |
| Appointment Service | 8002 | Service rendez-vous |
| Inspection Service | 8003 | Service inspection |
| OCR Service | 8008 | Service OCR |
| PostgreSQL | 5433 | Base de données |
| Adminer | 8080 | Interface admin DB |

---

## 📝 Notes Importantes

1. **Services non exposés** : Certains microservices (Certificate, Defect, Payment, Chat, Settings) ne sont pas exposés dans docker-compose mais peuvent être utilisés en interne.

2. **Intégration actuelle** : L'application Next.js utilise principalement Prisma pour accéder directement à PostgreSQL, plutôt que d'appeler tous les microservices. Les microservices sont disponibles pour une architecture plus distribuée à l'avenir.

3. **OCR Service** : Le service OCR nécessite des ressources importantes (PyTorch, EasyOCR) et peut prendre du temps au premier démarrage pour télécharger les modèles.

4. **Stripe** : Le paiement est intégré directement dans Next.js via l'API Stripe, pas via le microservice payment.

---

## 🚀 Démarrage Rapide

```bash
# Démarrer tous les services
docker-compose up -d

# Voir les logs
docker-compose logs -f

# Démarrer seulement un service
docker-compose up ocr_service

# Reconstruire un service
docker-compose build ocr_service
```

---

## 📚 Documentation API

Chaque microservice FastAPI expose automatiquement une documentation Swagger UI :
- User Service : http://localhost:8000/docs
- Vehicle Service : http://localhost:8001/docs
- Appointment Service : http://localhost:8002/docs
- Inspection Service : http://localhost:8003/docs
- OCR Service : http://localhost:8008/docs

