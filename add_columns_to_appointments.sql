-- Script pour ajouter les colonnes manquantes à la table appointments
ALTER TABLE appointments.appointments
ADD COLUMN IF NOT EXISTS appointment_date DATE,
ADD COLUMN IF NOT EXISTS appointment_time TIME;
