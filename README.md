# 🎓 Formulaire AGEFICE 2025 - Digitalisation

Solution web complète pour digitaliser le formulaire officiel AGEFICE de demande de financement formation.

## 🚀 Site en Ligne

**URL :** https://saloua40.github.io/

## ✨ Fonctionnalités

- ✅ Affichage du PDF AGEFICE officiel sans déformation
- ✅ Validation intelligente de 61 champs obligatoires
- ✅ Upload de 8 pièces jointes obligatoires
- ✅ Progression en temps réel
- ✅ Envoi automatique par email
- ✅ Conforme RGPD

## 📁 Structure des Fichiers

```
saloua40.github.io/
├── index.html                                   ← Page principale
├── style.css                                    ← Design et styles
├── script.js                                    ← Logique JavaScript
├── AGEFICE-Demande-de-prise-en-charge-2025.pdf ← PDF officiel (à ajouter)
└── README.md                                    ← Ce fichier
```

## ⚠️ IMPORTANT - Fichier PDF Manquant

**Vous devez ajouter le fichier PDF AGEFICE :**

1. Téléchargez votre PDF officiel AGEFICE
2. Renommez-le EXACTEMENT : `AGEFICE-Demande-de-prise-en-charge-2025.pdf`
3. Uploadez-le dans ce dépôt (à la racine, au même niveau que index.html)

Sans le PDF, le formulaire affichera un message d'erreur avec un mode démo.

## 🔧 Configuration

### Clés API Actuelles

Les clés suivantes sont déjà configurées dans `script.js` :

```javascript
// Adobe PDF Embed API
ADOBE_CLIENT_ID = '1933aa64c4e04bd0a8261f9e6ff445cc'

// EmailJS (pour l'envoi d'emails)
EMAIL_SERVICE_ID = 'service_imj8k36'
EMAIL_TEMPLATE_ID = 'template_b2qpm0i'
EMAIL_USER_ID = 'vtvGVCpXyrpNZolnB2Z9Q'
```

⚠️ **Ces clés sont des clés de test.** Pour la production, remplacez-les par vos propres clés.

## 🎯 Utilisation

1. Les utilisateurs ouvrent https://saloua40.github.io/
2. Ils remplissent le PDF AGEFICE directement dans le navigateur
3. Ils uploadent les 8 pièces jointes obligatoires
4. Le système valide automatiquement la complétude
5. Envoi par email quand tout est complété

## 📧 Support

Pour toute question ou problème :
- Consultez la console du navigateur (F12) pour les erreurs
- Vérifiez que le PDF est bien uploadé avec le bon nom
- Videz le cache du navigateur (Ctrl+Shift+R)

## 📄 Licence

Solution développée pour la digitalisation des formulaires AGEFICE.
© 2025 - Tous droits réservés.