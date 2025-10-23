// ============================================
// SCRIPT FORMULAIRE AGEFICE - VERSION DÉFINITIVE SANS ADOBE API
// Utilise le viewer PDF natif du navigateur (plus fiable)
// ============================================

// ============================================
// CONFIGURATION
// ============================================
const CONFIG = {
    pdfUrl: 'AGEFICE-Demande-de-prise-en-charge-2025.pdf',
    emailjs: {
        serviceId: 'service_imj8k36',
        templateId: 'template_b2qpm0i',
        userId: 'vtvGVCpXyrpNZolnB2Z9Q'
    },
    validation: {
        maxFileSize: 5 * 1024 * 1024, // 5 MB
        acceptedFormats: ['.pdf', '.jpg', '.jpeg', '.png'],
        requiredFields: 61,
        optionalFields: 4,
        requiredAttachments: 8
    }
};

// ============================================
// ÉTAT DE L'APPLICATION
// ============================================
const appState = {
    pdfLoaded: false,
    isDemoMode: false,
    uploadedFiles: {},
    validationStatus: {
        fields: 0,
        attachments: 0
    }
};

// ============================================
// INITIALISATION
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Initialisation du formulaire AGEFICE...');
    
    // Initialiser EmailJS
    initEmailJS();
    
    // Charger le PDF avec viewer natif
    loadPDFNative();
    
    // Initialiser les gestionnaires d'événements
    initEventListeners();
    
    // Initialiser la validation
    initValidation();
    
    console.log('✅ Initialisation terminée');
});

// ============================================
// CHARGEMENT DU PDF (VIEWER NATIF)
// ============================================
function loadPDFNative() {
    console.log('📄 Chargement du PDF avec viewer natif...');
    
    const pdfContainer = document.getElementById('pdf-container');
    const loadingDiv = document.getElementById('pdf-loading');
    const errorDiv = document.getElementById('pdf-error');
    
    // Créer l'iframe avec le PDF
    const iframe = document.createElement('iframe');
    iframe.id = 'pdf-viewer';
    iframe.src = CONFIG.pdfUrl;
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.border = 'none';
    iframe.style.borderRadius = '8px';
    
    // Gérer le chargement réussi
    iframe.onload = function() {
        console.log('✅ PDF chargé avec succès');
        loadingDiv.style.display = 'none';
        errorDiv.style.display = 'none';
        pdfContainer.appendChild(iframe);
        appState.pdfLoaded = true;
        updateProgress();
    };
    
    // Gérer les erreurs de chargement
    iframe.onerror = function() {
        console.error('❌ Erreur de chargement du PDF');
        loadingDiv.style.display = 'none';
        errorDiv.style.display = 'block';
        
        // Afficher un message d'erreur détaillé
        errorDiv.innerHTML = `
            <div style="padding: 30px; text-align: center;">
                <div style="font-size: 48px; margin-bottom: 20px;">⚠️</div>
                <h3 style="color: #d32f2f; margin-bottom: 15px;">PDF Non Trouvé</h3>
                <p style="margin-bottom: 20px;">Le fichier PDF AGEFICE n'a pas été trouvé sur le serveur.</p>
                <div style="background: #fff3cd; padding: 15px; border-radius: 8px; margin-bottom: 20px; text-align: left;">
                    <strong>📋 Actions requises :</strong>
                    <ol style="margin: 10px 0 0 20px; line-height: 1.8;">
                        <li>Uploadez le fichier <code>AGEFICE-Demande-de-prise-en-charge-2025.pdf</code> sur GitHub</li>
                        <li>Vérifiez que le nom du fichier est exactement correct</li>
                        <li>Attendez 2-3 minutes (mise à jour GitHub Pages)</li>
                        <li>Rechargez cette page</li>
                    </ol>
                </div>
                <button onclick="location.reload()" style="background: #1976d2; color: white; border: none; padding: 12px 30px; border-radius: 6px; cursor: pointer; font-size: 16px; margin-right: 10px;">
                    🔄 Recharger la Page
                </button>
                <button onclick="enableDemoMode()" style="background: #388e3c; color: white; border: none; padding: 12px 30px; border-radius: 6px; cursor: pointer; font-size: 16px;">
                    ✅ Continuer Sans PDF (Test)
                </button>
            </div>
        `;
    };
    
    // Détecter si le PDF existe avec un test préalable
    fetch(CONFIG.pdfUrl, { method: 'HEAD' })
        .then(response => {
            if (response.ok) {
                console.log('✅ PDF détecté sur le serveur');
                // Le PDF existe, on peut charger l'iframe
            } else {
                console.error('❌ PDF introuvable (code:', response.status, ')');
                iframe.onerror();
            }
        })
        .catch(error => {
            console.error('❌ Erreur réseau:', error);
            iframe.onerror();
        });
}

// ============================================
// MODE DÉMO
// ============================================
function enableDemoMode() {
    console.log('🎭 Activation du mode démo');
    appState.isDemoMode = true;
    appState.pdfLoaded = true; // Simuler le chargement du PDF
    
    const pdfSection = document.getElementById('pdf-section');
    pdfSection.innerHTML = `
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 60px 20px; border-radius: 12px; text-align: center;">
            <div style="font-size: 64px; margin-bottom: 20px;">🎭</div>
            <h2 style="margin-bottom: 15px;">Mode Démo Activé</h2>
            <p style="font-size: 18px; opacity: 0.9; margin-bottom: 25px;">
                Vous pouvez tester toutes les fonctionnalités du formulaire<br>
                (validation, uploads, progression) sans le PDF.
            </p>
            <div style="background: rgba(255,255,255,0.2); padding: 20px; border-radius: 8px; max-width: 500px; margin: 0 auto;">
                <p style="margin: 0;">
                    <strong>📝 Note :</strong> Une fois le PDF uploadé sur GitHub,<br>
                    rechargez la page pour le visualiser normalement.
                </p>
            </div>
        </div>
    `;
    
    updateProgress();
    showNotification('Mode démo activé ! Testez les fonctionnalités.', 'success');
}

// ============================================
// INITIALISATION EMAILJS
// ============================================
function initEmailJS() {
    console.log('📧 Initialisation EmailJS...');
    try {
        emailjs.init(CONFIG.emailjs.userId);
        console.log('✅ EmailJS initialisé');
    } catch (error) {
        console.error('❌ Erreur EmailJS:', error);
    }
}

// ============================================
// GESTIONNAIRES D'ÉVÉNEMENTS
// ============================================
function initEventListeners() {
    console.log('🎯 Initialisation des événements...');
    
    // Upload de fichiers
    const uploadInputs = document.querySelectorAll('.upload-input');
    uploadInputs.forEach(input => {
        input.addEventListener('change', handleFileUpload);
    });
    
    // Boutons de suppression
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('remove-file')) {
            handleFileRemove(e);
        }
    });
    
    // Checkbox RGPD
    const rgpdCheckbox = document.getElementById('rgpd-consent');
    if (rgpdCheckbox) {
        rgpdCheckbox.addEventListener('change', updateProgress);
    }
    
    // Bouton de validation
    const validateBtn = document.getElementById('validate-btn');
    if (validateBtn) {
        validateBtn.addEventListener('click', handleFormSubmit);
    }
    
    console.log('✅ Événements initialisés');
}

// ============================================
// GESTION DES UPLOADS
// ============================================
function handleFileUpload(event) {
    const input = event.target;
    const uploadZone = input.closest('.upload-zone');
    const fileId = input.id;
    const file = input.files[0];
    
    if (!file) return;
    
    console.log('📎 Upload fichier:', file.name);
    
    // Validation du fichier
    const validation = validateFile(file);
    if (!validation.valid) {
        showNotification(validation.message, 'error');
        input.value = '';
        return;
    }
    
    // Stocker le fichier
    appState.uploadedFiles[fileId] = file;
    
    // Afficher l'aperçu
    displayFilePreview(uploadZone, file, fileId);
    
    // Mettre à jour la progression
    updateProgress();
    
    showNotification(`✅ ${file.name} ajouté avec succès`, 'success');
}

function validateFile(file) {
    // Vérifier la taille
    if (file.size > CONFIG.validation.maxFileSize) {
        return {
            valid: false,
            message: `❌ Fichier trop volumineux (max ${CONFIG.validation.maxFileSize / 1024 / 1024} MB)`
        };
    }
    
    // Vérifier le format
    const extension = '.' + file.name.split('.').pop().toLowerCase();
    if (!CONFIG.validation.acceptedFormats.includes(extension)) {
        return {
            valid: false,
            message: `❌ Format non accepté. Formats autorisés: ${CONFIG.validation.acceptedFormats.join(', ')}`
        };
    }
    
    return { valid: true };
}

function displayFilePreview(uploadZone, file, fileId) {
    const preview = uploadZone.querySelector('.file-preview');
    const icon = uploadZone.querySelector('.upload-icon');
    const text = uploadZone.querySelector('.upload-text');
    
    // Masquer l'icône et le texte par défaut
    icon.style.display = 'none';
    text.style.display = 'none';
    
    // Afficher l'aperçu
    preview.style.display = 'flex';
    preview.innerHTML = `
        <div style="display: flex; align-items: center; width: 100%; justify-content: space-between;">
            <div style="display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0;">
                <span style="font-size: 24px;">📄</span>
                <div style="flex: 1; min-width: 0;">
                    <div style="font-weight: 500; color: #1976d2; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                        ${file.name}
                    </div>
                    <div style="font-size: 12px; color: #757575; margin-top: 2px;">
                        ${formatFileSize(file.size)}
                    </div>
                </div>
            </div>
            <button class="remove-file" data-file-id="${fileId}" style="background: #d32f2f; color: white; border: none; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-size: 14px; white-space: nowrap;">
                🗑️ Supprimer
            </button>
        </div>
    `;
    
    uploadZone.style.borderColor = '#388e3c';
    uploadZone.style.background = '#f1f8f4';
}

function handleFileRemove(event) {
    const fileId = event.target.dataset.fileId;
    const uploadZone = event.target.closest('.upload-zone');
    const input = document.getElementById(fileId);
    
    console.log('🗑️ Suppression fichier:', fileId);
    
    // Supprimer du stockage
    delete appState.uploadedFiles[fileId];
    
    // Réinitialiser l'input
    input.value = '';
    
    // Réinitialiser l'affichage
    const preview = uploadZone.querySelector('.file-preview');
    const icon = uploadZone.querySelector('.upload-icon');
    const text = uploadZone.querySelector('.upload-text');
    
    preview.style.display = 'none';
    preview.innerHTML = '';
    icon.style.display = 'block';
    text.style.display = 'block';
    
    uploadZone.style.borderColor = '#ddd';
    uploadZone.style.background = '#fafafa';
    
    // Mettre à jour la progression
    updateProgress();
    
    showNotification('Fichier supprimé', 'info');
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

// ============================================
// SYSTÈME DE VALIDATION
// ============================================
function initValidation() {
    console.log('✅ Système de validation initialisé');
    updateProgress();
}

function updateProgress() {
    // Calculer la progression
    const pdfProgress = appState.pdfLoaded ? 1 : 0;
    const attachmentsCount = Object.keys(appState.uploadedFiles).length;
    const attachmentsProgress = attachmentsCount / CONFIG.validation.requiredAttachments;
    const rgpdChecked = document.getElementById('rgpd-consent')?.checked ? 1 : 0;
    
    // Progression totale (pondérée)
    const totalProgress = (
        (pdfProgress * 30) +           // PDF: 30%
        (attachmentsProgress * 60) +    // Pièces jointes: 60%
        (rgpdChecked * 10)              // RGPD: 10%
    );
    
    // Mettre à jour la barre de progression
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    
    if (progressBar) {
        progressBar.style.width = totalProgress + '%';
        progressBar.setAttribute('aria-valuenow', Math.round(totalProgress));
    }
    
    if (progressText) {
        progressText.textContent = Math.round(totalProgress) + '%';
    }
    
    // Mettre à jour les compteurs
    updateCounters(pdfProgress, attachmentsCount, rgpdChecked);
    
    // Activer/désactiver le bouton de validation
    const validateBtn = document.getElementById('validate-btn');
    if (validateBtn) {
        const isComplete = totalProgress === 100;
        validateBtn.disabled = !isComplete;
        validateBtn.style.opacity = isComplete ? '1' : '0.5';
        validateBtn.style.cursor = isComplete ? 'pointer' : 'not-allowed';
    }
    
    console.log('📊 Progression:', Math.round(totalProgress) + '%');
}

function updateCounters(pdfProgress, attachmentsCount, rgpdChecked) {
    // Compteur PDF
    const pdfStatus = document.querySelector('.status-item:nth-child(1) .status-value');
    if (pdfStatus) {
        pdfStatus.textContent = pdfProgress ? '✅ Chargé' : '⏳ En attente';
        pdfStatus.style.color = pdfProgress ? '#388e3c' : '#f57c00';
    }
    
    // Compteur pièces jointes
    const attachmentsStatus = document.querySelector('.status-item:nth-child(2) .status-value');
    if (attachmentsStatus) {
        attachmentsStatus.textContent = `${attachmentsCount}/${CONFIG.validation.requiredAttachments}`;
        attachmentsStatus.style.color = attachmentsCount === CONFIG.validation.requiredAttachments ? '#388e3c' : '#f57c00';
    }
    
    // Compteur RGPD
    const rgpdStatus = document.querySelector('.status-item:nth-child(3) .status-value');
    if (rgpdStatus) {
        rgpdStatus.textContent = rgpdChecked ? '✅ Accepté' : '⏳ Requis';
        rgpdStatus.style.color = rgpdChecked ? '#388e3c' : '#f57c00';
    }
}

// ============================================
// SOUMISSION DU FORMULAIRE
// ============================================
async function handleFormSubmit(event) {
    event.preventDefault();
    console.log('📤 Soumission du formulaire...');
    
    // Vérifications finales
    const validation = performFinalValidation();
    if (!validation.valid) {
        showNotification(validation.message, 'error');
        return;
    }
    
    // Afficher modal de confirmation
    showConfirmationModal();
}

function performFinalValidation() {
    // Vérifier le PDF
    if (!appState.pdfLoaded) {
        return {
            valid: false,
            message: '❌ Le PDF doit être chargé avant la soumission'
        };
    }
    
    // Vérifier les pièces jointes
    const attachmentsCount = Object.keys(appState.uploadedFiles).length;
    if (attachmentsCount < CONFIG.validation.requiredAttachments) {
        return {
            valid: false,
            message: `❌ ${CONFIG.validation.requiredAttachments - attachmentsCount} pièce(s) jointe(s) manquante(s)`
        };
    }
    
    // Vérifier le consentement RGPD
    const rgpdChecked = document.getElementById('rgpd-consent')?.checked;
    if (!rgpdChecked) {
        return {
            valid: false,
            message: '❌ Vous devez accepter les conditions RGPD'
        };
    }
    
    return { valid: true };
}

function showConfirmationModal() {
    const modal = document.getElementById('confirmation-modal');
    modal.style.display = 'flex';
    
    // Bouton confirmer
    document.getElementById('confirm-send').onclick = async function() {
        modal.style.display = 'none';
        await sendForm();
    };
    
    // Bouton annuler
    document.getElementById('cancel-send').onclick = function() {
        modal.style.display = 'none';
    };
}

async function sendForm() {
    console.log('📧 Envoi du formulaire par email...');
    
    // Afficher modal de chargement
    const loadingModal = document.getElementById('loading-modal');
    loadingModal.style.display = 'flex';
    
    try {
        // Préparer les données
        const formData = {
            timestamp: new Date().toLocaleString('fr-FR'),
            attachmentsCount: Object.keys(appState.uploadedFiles).length,
            attachmentsList: Object.values(appState.uploadedFiles).map(f => f.name).join(', '),
            mode: appState.isDemoMode ? 'Mode Démo' : 'Mode Production'
        };
        
        // Envoyer via EmailJS
        const response = await emailjs.send(
            CONFIG.emailjs.serviceId,
            CONFIG.emailjs.templateId,
            formData
        );
        
        console.log('✅ Email envoyé:', response);
        
        // Masquer modal de chargement
        loadingModal.style.display = 'none';
        
        // Afficher modal de succès
        showSuccessModal();
        
    } catch (error) {
        console.error('❌ Erreur envoi:', error);
        loadingModal.style.display = 'none';
        showNotification('❌ Erreur lors de l\'envoi. Veuillez réessayer.', 'error');
    }
}

function showSuccessModal() {
    const modal = document.getElementById('success-modal');
    modal.style.display = 'flex';
    
    document.getElementById('close-success').onclick = function() {
        modal.style.display = 'none';
        // Réinitialiser le formulaire
        resetForm();
    };
}

function resetForm() {
    // Réinitialiser l'état
    appState.uploadedFiles = {};
    
    // Réinitialiser les inputs
    document.querySelectorAll('.upload-input').forEach(input => {
        input.value = '';
    });
    
    // Réinitialiser les zones d'upload
    document.querySelectorAll('.upload-zone').forEach(zone => {
        const preview = zone.querySelector('.file-preview');
        const icon = zone.querySelector('.upload-icon');
        const text = zone.querySelector('.upload-text');
        
        preview.style.display = 'none';
        preview.innerHTML = '';
        icon.style.display = 'block';
        text.style.display = 'block';
        
        zone.style.borderColor = '#ddd';
        zone.style.background = '#fafafa';
    });
    
    // Décocher RGPD
    const rgpdCheckbox = document.getElementById('rgpd-consent');
    if (rgpdCheckbox) {
        rgpdCheckbox.checked = false;
    }
    
    // Mettre à jour la progression
    updateProgress();
    
    console.log('🔄 Formulaire réinitialisé');
}

// ============================================
// SYSTÈME DE NOTIFICATIONS
// ============================================
function showNotification(message, type = 'info') {
    // Créer la notification
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
        max-width: 400px;
    `;
    
    // Couleurs selon le type
    const colors = {
        success: '#388e3c',
        error: '#d32f2f',
        warning: '#f57c00',
        info: '#1976d2'
    };
    
    notification.style.background = colors[type] || colors.info;
    notification.textContent = message;
    
    // Ajouter au DOM
    document.body.appendChild(notification);
    
    // Supprimer après 4 secondes
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 4000);
}

// ============================================
// ANIMATIONS CSS
// ============================================
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// ============================================
// FONCTIONS GLOBALES (appelées depuis HTML)
// ============================================
window.enableDemoMode = enableDemoMode;

console.log('✅ Script AGEFICE chargé avec succès');
