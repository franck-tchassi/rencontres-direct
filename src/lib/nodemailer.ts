//lib/nodemailer.ts

import nodemailer from 'nodemailer';

// Vérification des variables d'environnement
const requiredEnvVars = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASSWORD'];
const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingVars.length > 0) {
  console.warn('⚠️ Variables SMTP manquantes:', missingVars);
  console.warn('L\'envoi d\'emails ne fonctionnera pas sans ces variables.');
}

// Configuration du transporteur Nodemailer
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_PORT === '465', // true pour 465, false pour autres ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

// Vérification de la connexion au démarrage
export const verifyTransporter = async () => {
  // Si des variables manquent, on skip la vérification
  if (missingVars.length > 0) {
    console.log('⏭️ Vérification SMTP ignorée (variables manquantes)');
    return false;
  }

  try {
    await transporter.verify();
    console.log('✅ Serveur SMTP configuré avec succès');
    return true;
  } catch (error: any) {
    console.error('❌ Erreur configuration SMTP:', error.message);
    return false;
  }
};

// Fonction utilitaire pour envoyer des emails - C'EST CE QUI MANQUE !
export const sendEmail = async (mailOptions: nodemailer.SendMailOptions) => {
  // Si des variables SMTP manquent, on simule l'envoi en développement
  if (missingVars.length > 0) {
    if (process.env.NODE_ENV === 'development') {
      console.log('📧 [DEV] Email simulé:', {
        to: mailOptions.to,
        subject: mailOptions.subject,
        from: mailOptions.from,
      });
      return { messageId: 'dev-simulated-' + Date.now() };
    } else {
      throw new Error('Configuration SMTP incomplète');
    }
  }

  try {
    const result = await transporter.sendMail(mailOptions);
    console.log('✅ Email envoyé:', result.messageId);
    return result;
  } catch (error: any) {
    console.error('❌ Erreur envoi email:', error);
    throw error;
  }
};

export default transporter;