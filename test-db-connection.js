const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testConnection() {
  try {
    console.log('Tentative de connexion à la base de données...');
    await prisma.$connect();
    console.log('✅ Connexion à la base de données réussie !');

    // Vérifier si la table appointments existe
    try {
      const appointments = await prisma.appointments.findMany();
      console.log('✅ Table `appointments` trouvée avec succès !');
      console.log('📋 Nombre de rendez-vous :', appointments.length);
      
      if (appointments.length > 0) {
        console.log('📄 Premier rendez-vous :', JSON.stringify(appointments[0], null, 2));
      }
    } catch (tableError) {
      console.error('❌ Erreur lors de l\'accès à la table `appointments` :', tableError.message);
      console.error('Assurez-vous que la table existe et que les permissions sont correctes.');
    }
  } catch (error) {
    console.error('❌ Erreur de connexion à la base de données :', error.message);
    console.error('Vérifiez les informations de connexion dans votre fichier .env ou prisma/schema.prisma');
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();
