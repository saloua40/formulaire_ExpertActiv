// ⚠️ CLÉS API - CONFIGURATION COMPLÈTE
const ADOBE_CLIENT_ID = '1933aa64c4e04bd0a8261f9e6ff445cc'; // Votre clé Adobe
const EMAIL_SERVICE_ID = 'service_imj8k36';
const EMAIL_TEMPLATE_ID = 'template_b2qpm0i';
const EMAIL_USER_ID = 'vtvGVCpXyrpNZolnB2Z9Q';

// État du formulaire
let formState = {
    pdfFieldsCompleted: 0,
    totalPdfFields: 61,
    attachmentsUploaded: 0,
    totalAttachments: 8,
    rgpdConsent: false,
    pdfFormData: {},
    uploadedFiles: []
};

// Liste des champs obligatoires du PDF AGEFICE
const requiredPdfFields = [
    'point_accueil_nom', 'point_accueil_numero', 'point_accueil_interlocuteur',
    'point_accueil_adresse', 'point_accueil_code_postal', 'point_accueil_ville', 'point_accueil_telephone',
    'entreprise_nom', 'entreprise_mail', 'entreprise_code_ape_naf', 'entreprise_activite',
    'entreprise_adresse', 'entreprise_code_postal', 'entreprise_ville',
    'participant_civilite', 'participant_nom', 'participant_nom_naissance', 'participant_prenom',
    'participant_date_naissance', 'participant_securite_sociale', 'participant_telephone',
    'participant_siret', 'participant_forme_juridique', 'participant_mail', 'participant_niveau_diplome',
    'participant_dirigeant_depuis',
    'organisme_formation_raison', 'organisme_formation_numero', 'organisme_formation_adresse',
    'organisme_formation_code_postal', 'organisme_formation_ville', 'organisme_formation_siret',
    'organisme_formation_responsable_civilite', 'organisme_formation_responsable_nom',
    'organisme_formation_responsable_prenom', 'organisme_formation_responsable_tel',
    'organisme_formation_responsable_mail', 'organisme_formation_contact_nom',
    'type_action', 'formation_intitule_precis', 'formation_thematique', 'formation_modalite',
    'formation_date_debut', 'formation_date_fin', 'formation_cout_total', 'formation_en_entreprise',
    'formation_adresse_lieu', 'formation_code_postal_lieu', 'formation_ville_lieu', 'formateur_nom',
    'modalites_deroulement', 'modalites_evaluation', 'nature_certification'
];

let adobeDCView = null;
let pdfLoaded = false;

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 Initialisation du formulaire AGEFICE...');
    initializePDF();
    initializeAttachments();
    initializeValidation();
    updateProgress();
});

// ✅ CORRECTION : Fonction pour obtenir le bon chemin du PDF
function getPdfUrl() {
    // Si vous êtes sur GitHub Pages avec un nom de dépôt
    // Par exemple: https://username.github.io/nom-depot/
    const basePath = window.location.pathname.split('/').slice(0, -1).join('/');
    const pdfName = 'AGEFICE-Demande-de-prise-en-charge-2025.pdf';
    
    // Essayer d'abord le chemin relatif simple
    return `./${pdfName}`;
    
    // Si ça ne marche pas, utilisez le chemin absolu :
    // return `${window.location.origin}${basePath}/${pdfName}`;
}

// Initialisation du PDF Adobe
function initializePDF() {
    console.log('📄 Chargement du PDF AGEFICE...');
    
    if (typeof AdobeDC === 'undefined') {
        console.error('❌ Adobe PDF Embed API non chargé');
        showPdfError('API Adobe non chargée. Vérifiez votre connexion internet.');
        return;
    }

    try {
        adobeDCView = new AdobeDC.View({
            clientId: ADOBE_CLIENT_ID,
            divId: 'adobe-dc-view'
        });

        // ✅ CORRECTION : Utiliser la fonction getPdfUrl()
        const pdfUrl = getPdfUrl();
        console.log('📍 Chemin PDF:', pdfUrl);

        adobeDCView.previewFile({
            content: { location: { url: pdfUrl } },
            metaData: { fileName: 'AGEFICE-Demande-de-prise-en-charge-2025.pdf' }
        }, {
            enableFormFillApi: true,
            showLeftHandPanel: false,
            showDownloadPDF: false,
            showPrintPDF: false,
            showAnnotationTools: false,
            focusOnRendering: true
        }).then(() => {
            console.log('✅ PDF chargé avec succès !');
            pdfLoaded = true;
        }).catch((error) => {
            console.error('❌ Erreur chargement PDF:', error);
            showPdfError(`Le fichier PDF n'a pas été trouvé. Vérifiez qu'il est bien uploadé sur GitHub : ${pdfUrl}`);
        });

        // Écouter les changements dans le formulaire
        adobeDCView.registerCallback(
            AdobeDC.View.Enum.CallbackType.GET_FORM_DATA,
            function(formData) {
                handlePdfFormChange(formData);
            }
        );

    } catch (error) {
        console.error('❌ Erreur initialisation PDF:', error);
        showPdfError(error.message);
    }
}

// ✅ NOUVEAU : Afficher une erreur claire
function showPdfError(message) {
    document.getElementById('adobe-dc-view').innerHTML = `
        <div style="border: 2px solid #dc3545; padding: 40px; text-align: center; border-radius: 10px; background: #f8d7da;">
            <h3 style="color: #dc3545; margin-bottom: 15px;">⚠️ Erreur de Chargement du PDF</h3>
            <p style="color: #721c24; margin-bottom: 20px; font-weight: 500;">
                ${message}
            </p>
            <div style="background: white; padding: 20px; border-radius: 8px; text-align: left; margin: 20px 0;">
                <h4 style="color: #495057; margin-bottom: 10px;">🔧 Solutions :</h4>
                <ol style="color: #6c757d; line-height: 2;">
                    <li>Vérifiez que le fichier <strong>AGEFICE-Demande-de-prise-en-charge-2025.pdf</strong> est bien dans votre dépôt GitHub</li>
                    <li>Vérifiez l'orthographe exacte du nom du fichier</li>
                    <li>Attendez 2-3 minutes après le push GitHub (temps de déploiement)</li>
                    <li>Videz le cache de votre navigateur (Ctrl+F5)</li>
                    <li>Ouvrez la console (F12) pour voir les erreurs détaillées</li>
                </ol>
            </div>
            <button onclick="location.reload()" style="background: #667eea; color: white; padding: 12px 25px; border: none; border-radius: 25px; cursor: pointer; font-weight: 600; margin-top: 15px;">
                🔄 Recharger la page
            </button>
            <button onclick="simulatePdfFilling()" style="background: #28a745; color: white; padding: 12px 25px; border: none; border-radius: 25px; cursor: pointer; font-weight: 600; margin-top: 15px; margin-left: 10px;">
                🎯 Mode Démo (Test)
            </button>
        </div>
    `;
}

// Simulation pour tester sans PDF
function simulatePdfFilling() {
    const intervals = [20, 35, 50, 70, 85, 100];
    let currentStep = 0;
    
    const simulateInterval = setInterval(() => {
        if (currentStep < intervals.length) {
            const percentage = intervals[currentStep];
            formState.pdfFieldsCompleted = Math.floor((percentage / 100) * formState.totalPdfFields);
            updateProgress();
            currentStep++;
        } else {
            clearInterval(simulateInterval);
        }
    }, 1000);
}

function handlePdfFormChange(formData) {
    console.log('📝 Données du formulaire PDF mises à jour:', formData);
    formState.pdfFormData = formData;
    
    let filledCount = 0;
    requiredPdfFields.forEach(fieldName => {
        if (formData[fieldName] && formData[fieldName].trim() !== '') {
            filledCount++;
        }
    });
    
    formState.pdfFieldsCompleted = filledCount;
    updateProgress();
}

function initializeAttachments() {
    for (let i = 1; i <= 8; i++) {
        const fileInput = document.getElementById(`pj${i}`);
        const statusSpan = document.getElementById(`status${i}`);
        
        fileInput.addEventListener('change', function(e) {
            handleFileUpload(e, i, statusSpan);
        });
    }
}

function handleFileUpload(event, index, statusElement) {
    const file = event.target.files[0];
    if (!file) return;
    
    const validationResult = validateFile(file);
    if (!validationResult.valid) {
        statusElement.textContent = `❌ ${validationResult.error}`;
        statusElement.className = 'status error';
        event.target.value = '';
        return;
    }
    
    statusElement.textContent = `✅ ${file.name} (${formatFileSize(file.size)})`;
    statusElement.className = 'status uploaded';
    
    formState.uploadedFiles[index - 1] = file;
    updateAttachmentCount();
}

function validateFile(file) {
    const maxSize = 5 * 1024 * 1024;
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    
    if (file.size > maxSize) {
        return { valid: false, error: 'Fichier trop volumineux (max 5MB)' };
    }
    
    if (!allowedTypes.includes(file.type)) {
        return { valid: false, error: 'Format non autorisé (PDF, JPG, PNG uniquement)' };
    }
    
    return { valid: true };
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function updateAttachmentCount() {
    formState.attachmentsUploaded = formState.uploadedFiles.filter(file => file).length;
    updateProgress();
}

function initializeValidation() {
    document.getElementById('rgpdConsent').addEventListener('change', function(e) {
        formState.rgpdConsent = e.target.checked;
        updateProgress();
    });
    
    document.getElementById('submitBtn').addEventListener('click', handleSubmit);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);
    document.getElementById('confirmBtn').addEventListener('click', confirmSubmit);
    document.getElementById('closeSuccessBtn').addEventListener('click', closeModal);
}

function updateProgress() {
    const totalRequired = formState.totalPdfFields + formState.totalAttachments + 1;
    const completed = formState.pdfFieldsCompleted + formState.attachmentsUploaded + (formState.rgpdConsent ? 1 : 0);
    const percentage = Math.round((completed / totalRequired) * 100);
    
    document.getElementById('progressFill').style.width = percentage + '%';
    document.getElementById('progressText').textContent = `Formulaire à ${percentage}% complété`;
    
    const missingFields = formState.totalPdfFields - formState.pdfFieldsCompleted;
    const missingAttachments = formState.totalAttachments - formState.attachmentsUploaded;
    const missingRgpd = !formState.rgpdConsent;
    
    const missingItems = [];
    if (missingFields > 0) missingItems.push(`${missingFields} champs obligatoires`);
    if (missingAttachments > 0) missingItems.push(`${missingAttachments} pièces jointes`);
    if (missingRgpd) missingItems.push('consentement RGPD');
    
    let missingText;
    if (missingItems.length === 0) {
        missingText = '✅ Formulaire complètement rempli !';
        document.getElementById('missingItems').style.background = '#d4edda';
        document.getElementById('missingItems').style.color = '#155724';
        document.getElementById('missingItems').style.borderColor = '#28a745';
    } else {
        missingText = `⚠️ Manque: ${missingItems.join(' + ')}`;
    }
    
    document.getElementById('missingItems').textContent = missingText;
    
    const isComplete = percentage === 100;
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = !isComplete;
    
    if (isComplete) {
        submitBtn.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
        document.querySelector('.submit-help').textContent = '🎉 Tout est prêt ! Vous pouvez envoyer votre demande.';
        document.querySelector('.submit-help').style.color = '#28a745';
    }
    
    console.log(`📊 Progression: ${percentage}% (PDF: ${formState.pdfFieldsCompleted}/${formState.totalPdfFields}, PJ: ${formState.attachmentsUploaded}/${formState.totalAttachments}, RGPD: ${formState.rgpdConsent})`);
}

function handleSubmit() {
    if (document.getElementById('submitBtn').disabled) return;
    document.getElementById('confirmModal').style.display = 'block';
}

function confirmSubmit() {
    closeModal();
    
    const submitBtn = document.getElementById('submitBtn');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<span class="btn-icon">⏳</span> Envoi en cours...';
    submitBtn.disabled = true;
    
    setTimeout(() => {
        sendFormData()
            .then(() => {
                document.getElementById('successModal').style.display = 'block';
                resetForm();
            })
            .catch((error) => {
                console.error('❌ Erreur envoi:', error);
                alert('❌ Erreur lors de l\'envoi. Veuillez réessayer.');
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            });
    }, 2000);
}

async function sendFormData() {
    try {
        const formData = new FormData();
        formData.append('pdfData', JSON.stringify(formState.pdfFormData));
        
        formState.uploadedFiles.forEach((file, index) => {
            if (file) {
                formData.append(`attachment_${index + 1}`, file);
            }
        });
        
        console.log('📧 Envoi des données:', {
            pdfData: formState.pdfFormData,
            attachments: formState.uploadedFiles.filter(f => f).length,
            timestamp: new Date().toISOString()
        });
        
        return Promise.resolve('Envoi simulé avec succès');
        
    } catch (error) {
        console.error('❌ Erreur dans sendFormData:', error);
        throw error;
    }
}

function resetForm() {
    formState = {
        pdfFieldsCompleted: 0,
        totalPdfFields: 61,
        attachmentsUploaded: 0,
        totalAttachments: 8,
        rgpdConsent: false,
        pdfFormData: {},
        uploadedFiles: []
    };
    
    for (let i = 1; i <= 8; i++) {
        document.getElementById(`pj${i}`).value = '';
        document.getElementById(`status${i}`).textContent = '❌ Non uploadé';
        document.getElementById(`status${i}`).className = 'status';
    }
    
    document.getElementById('rgpdConsent').checked = false;
    updateProgress();
}

function closeModal() {
    document.getElementById('confirmModal').style.display = 'none';
    document.getElementById('successModal').style.display = 'none';
}

window.addEventListener('click', function(event) {
    const confirmModal = document.getElementById('confirmModal');
    const successModal = document.getElementById('successModal');
    
    if (event.target === confirmModal) {
        confirmModal.style.display = 'none';
    }
    if (event.target === successModal) {
        successModal.style.display = 'none';
    }
});

window.addEventListener('error', function(event) {
    console.error('❌ Erreur JavaScript:', event.error);
});

console.log('✅ Script AGEFICE initialisé avec succès');
console.log('📋 Configuration:', {
    totalPdfFields: formState.totalPdfFields,
    totalAttachments: formState.totalAttachments,
    adobeClientId: ADOBE_CLIENT_ID ? 'Configuré' : 'À configurer'
});