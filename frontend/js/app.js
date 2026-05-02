// ============================================
// AI DOCTOR - MAIN APPLICATION
// ============================================

import { authManager } from './auth.js';
import { router } from './router.js';
import { medicalData } from './utils/medical-data.js';
import * as helpers from './utils/helpers.js';

// ============================================
// APPLICATION STATE
// ============================================

const CART_STORAGE_KEY = 'aiDoctorCart';
const CHECKOUT_STORAGE_KEY = 'aiDoctorCheckoutInfo';

function loadCartFromStorage() {
    try {
        const raw = localStorage.getItem(CART_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
}

function saveCartToStorage() {
    try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(appState.cart));
    } catch {}
    // Sync the navbar badge whenever the cart changes
    const navCount = document.getElementById('cartCount');
    if (navCount) {
        navCount.textContent = appState.cart.reduce((s, i) => s + i.quantity, 0);
    }
}

let appState = {
    selectedSymptoms: [],
    analysisResults: null,
    cart: loadCartFromStorage(),
    orders: [],
    medicineQuantities: {} // Track quantities for each medicine
};

// ============================================
// UI UPDATES
// ============================================

/**
 * Update navbar based on auth state
 */
function updateNavbar() {
    const authNav = document.getElementById('authNav');
    const userNav = document.getElementById('userNav');
    const guestNav = document.getElementById('guestNav');
    const userGreeting = document.getElementById('userGreeting');
    const adminBtn = document.getElementById('adminBtn');

    if (authManager.isAuthenticated()) {
        // Show authenticated navbar
        authNav?.classList.remove('hidden');
        userNav?.classList.remove('hidden');
        guestNav?.classList.add('hidden');

        // Update user greeting
        const user = authManager.getCurrentUser();
        if (user && userGreeting) {
            userGreeting.textContent = `Hello ${user.fullName || user.username}`;
        }
        // Show admin shortcut only for admins
        if (adminBtn) {
            if (user?.isAdmin) adminBtn.classList.remove('hidden');
            else adminBtn.classList.add('hidden');
        }
    } else {
        // Show guest navbar
        authNav?.classList.add('hidden');
        userNav?.classList.add('hidden');
        guestNav?.classList.remove('hidden');
        adminBtn?.classList.add('hidden');
    }
}

/**
 * Initialize age dropdown
 */
/**
 * Initialize age dropdown - no longer needed with number input
 * But keeping it for potential future use
 */
function initializeAgeDropdown() {
    // Age input is now a number field, no initialization needed
    console.log('Age field initialized as number input');
}

// ============================================
// AUTHENTICATION HANDLERS
// ============================================

/**
 * Handle registration
 */
async function handleRegister(event) {
    event.preventDefault();

    const fullName = document.getElementById('regFullName')?.value;
    const email = document.getElementById('regEmail')?.value;
    const password = document.getElementById('regPassword')?.value;
    const confirmPassword = document.getElementById('regConfirmPassword')?.value;
    const age = document.getElementById('regAge')?.value;
    const phone = document.getElementById('regPhone')?.value;
    const address = document.getElementById('regAddress')?.value;

    if (!fullName || !email || !password || !phone || !address) {
        helpers.showToast('Please fill all required fields', 'error');
        return;
    }

    if (password !== confirmPassword) {
        helpers.showToast('Passwords do not match', 'error');
        return;
    }

    helpers.showToast('Registering...', 'info');

    const result = await authManager.register({
        email,
        password,
        confirmPassword,
        fullName,
        age: age || null,
        phone,
        address
    });

    if (result.success) {
        helpers.showToast('Registration successful! Redirecting...', 'success');
        
        // Close modal
        document.getElementById('registerModal')?.classList.add('hidden');
        
        // Update navbar and redirect
        updateNavbar();
        setTimeout(() => {
            router.navigate('symptoms');
        }, 1000);
    } else {
        helpers.showToast(result.error, 'error');
    }
}

/**
 * Handle login
 */
async function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById('loginEmail')?.value;
    const password = document.getElementById('loginPassword')?.value;

    if (!email || !password) {
        helpers.showToast('Please enter email and password', 'error');
        return;
    }

    helpers.showToast('Logging in...', 'info');

    const result = await authManager.login(email, password);

    if (result.success) {
        helpers.showToast('Login successful!', 'success');
        
        // Close modal
        document.getElementById('loginModal')?.classList.add('hidden');
        
        // Update navbar and redirect
        updateNavbar();
        setTimeout(() => {
            router.navigate('symptoms');
        }, 1000);
    } else {
        helpers.showToast(result.error, 'error');
    }
}

/**
 * Handle logout
 */
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        authManager.logout();
        updateNavbar();
        router.navigate('landing');
        helpers.showToast('Logged out successfully', 'success');
    }
}

// ============================================
// NAVBAR EVENT LISTENERS
// ============================================

function initializeNavbar() {
    console.log('🎯 Initializing navbar event listeners...');
    
    // Mobile menu toggle would go here if needed

    // Symptoms button
    document.getElementById('symptomsBtn')?.addEventListener('click', () => {
        router.navigate('symptoms');
    });

    // Reports button
    document.getElementById('reportsBtn')?.addEventListener('click', () => {
        router.navigate('reports');
    });

    // Cart button
    document.getElementById('cartBtn')?.addEventListener('click', () => {
        router.navigate('cart');
    });

    // Admin button (for logged-in admins)
    document.getElementById('adminBtn')?.addEventListener('click', () => {
        router.navigate('admin');
    });

    // Back button
    document.getElementById('backBtn')?.addEventListener('click', () => {
        router.back();
    });

    // Re-render navbar when admin login changes auth state
    window.addEventListener('auth:changed', () => updateNavbar());

    // Logout button
    document.getElementById('logoutBtn')?.addEventListener('click', handleLogout);

    // Login/Register modals from navbar
    const loginButtons = document.querySelectorAll('[data-action="login"]');
    console.log(`📍 Found ${loginButtons.length} login buttons`);
    
    loginButtons.forEach((btn, idx) => {
        console.log(`➕ Attaching login click handler to button ${idx}`);
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('✅ LOGIN button clicked!');
            const regModal = document.getElementById('registerModal');
            const logModal = document.getElementById('loginModal');
            console.log(`📦 RegisterModal: ${regModal ? 'found' : 'NOT FOUND'}, LoginModal: ${logModal ? 'found' : 'NOT FOUND'}`);
            regModal?.classList.add('hidden');
            logModal?.classList.remove('hidden');
            console.log('✅ Modal toggle complete');
        });
    });

    const registerButtons = document.querySelectorAll('[data-action="register"]');
    console.log(`📍 Found ${registerButtons.length} register buttons`);
    
    registerButtons.forEach((btn, idx) => {
        console.log(`➕ Attaching register click handler to button ${idx}`);
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('✅ REGISTER button clicked!');
            const regModal = document.getElementById('registerModal');
            const logModal = document.getElementById('loginModal');
            console.log(`📦 RegisterModal: ${regModal ? 'found' : 'NOT FOUND'}, LoginModal: ${logModal ? 'found' : 'NOT FOUND'}`);
            logModal?.classList.add('hidden');
            regModal?.classList.remove('hidden');
            console.log('✅ Modal toggle complete');
        });
    });
    
    console.log('✅ Navbar initialization complete');
}

// ============================================
// MODAL EVENT LISTENERS
// ============================================

function initializeModals() {
    // Register form
    document.getElementById('registerForm')?.addEventListener('submit', handleRegister);

    // Login form
    document.getElementById('loginForm')?.addEventListener('submit', handleLogin);

    // Close modal buttons
    document.querySelector('.close-register-modal')?.addEventListener('click', () => {
        document.getElementById('registerModal')?.classList.add('hidden');
    });
    document.querySelector('.close-login-modal')?.addEventListener('click', () => {
        document.getElementById('loginModal')?.classList.add('hidden');
    });

    // Modal switch links
    document.querySelector('.switch-to-login')?.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('registerModal')?.classList.add('hidden');
        document.getElementById('loginModal')?.classList.remove('hidden');
    });
    document.querySelector('.switch-to-register')?.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('loginModal')?.classList.add('hidden');
        document.getElementById('registerModal')?.classList.remove('hidden');
    });

    // Close modals on overlay click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            if (modal) {
                modal.classList.add('hidden');
            }
        });
    });

    // Close modals on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.getElementById('registerModal')?.classList.add('hidden');
            document.getElementById('loginModal')?.classList.add('hidden');
        }
    });
}

// ============================================
// SYMPTOMS PAGE HANDLERS
// ============================================

/**
 * Initialize symptoms page interactions
 */
function initializeSymptomsPageInteractions() {
    // Add category filter listeners
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active class from all buttons
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            
            // Add active class to clicked button
            e.target.classList.add('active');
            
            // Filter symptoms by category
            const selectedCategory = e.target.dataset.category;
            const symptomCards = document.querySelectorAll('.symptom-card');
            
            symptomCards.forEach(card => {
                const checkbox = card.querySelector('.symptom-check');
                const symptomKey = checkbox.value;
                const symptom = medicalData.symptoms[symptomKey];
                
                if (selectedCategory === 'all' || symptom.category === selectedCategory) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });
    
    // Add search functionality
    const searchInput = document.getElementById('symptomSearch');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase();
            const symptomCards = document.querySelectorAll('.symptom-card');
            
            symptomCards.forEach(card => {
                const checkbox = card.querySelector('.symptom-check');
                const symptomKey = checkbox.value;
                const symptomName = symptomKey
                    .split('_')
                    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                    .join(' ');
                
                const symptom = medicalData.symptoms[symptomKey];
                const hindi = symptom.hindi || '';
                
                // Search in both English and Hindi names
                const matches = symptomName.toLowerCase().includes(searchTerm) || 
                               hindi.toLowerCase().includes(searchTerm);
                
                card.style.display = matches ? 'block' : 'none';
            });
        });
    }
}

function initializeSymptomsPage() {
    // Initialize symptoms grid from medical data
    const symptomsGrid = document.getElementById('symptomsGrid');
    if (!symptomsGrid) return;

    symptomsGrid.innerHTML = '';

    // Get all symptoms
    const allSymptoms = medicalData.symptoms || {};

    Object.entries(allSymptoms).forEach(([key, symptom]) => {
        // Convert key to readable name (fever -> Fever, body_ache -> Body Ache)
        const symptomName = key
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');

        const card = document.createElement('div');
        card.className = 'symptom-card';
        card.innerHTML = `
            <input type="checkbox" class="symptom-check" value="${key}" id="symptom-${key}">
            <label for="symptom-${key}" class="symptom-label">
                <span class="symptom-icon">${symptom.icon || '🏥'}</span>
                <span class="symptom-name">${symptomName}</span>
            </label>
        `;

        symptomsGrid.appendChild(card);

        // Make entire card clickable
        card.addEventListener('click', (e) => {
            // Prevent double-toggle if clicking checkbox directly
            if (e.target.tagName === 'INPUT') return;
            
            const checkbox = card.querySelector('.symptom-check');
            if (checkbox) {
                checkbox.checked = !checkbox.checked;
                // Trigger change event manually
                checkbox.dispatchEvent(new Event('change', { bubbles: true }));
            }
        });

        // Add change listener to checkbox
        const checkbox = card.querySelector('.symptom-check');
        checkbox?.addEventListener('change', (e) => {
            if (e.target.checked) {
                if (!appState.selectedSymptoms.includes(key)) {
                    appState.selectedSymptoms.push(key);
                }
            } else {
                appState.selectedSymptoms = appState.selectedSymptoms.filter(s => s !== key);
            }

            updateSelectedSymptoms();
        });
    });

    // Enable/disable analyze button
    const analyzeBtn = document.getElementById('analyzeBtn');
    if (analyzeBtn) {
        analyzeBtn.disabled = appState.selectedSymptoms.length === 0;
        analyzeBtn.addEventListener('click', handleAnalyzeSymptoms);
    }
}

/**
 * Update selected symptoms display
 */
function updateSelectedSymptoms() {
    const selectedCount = document.getElementById('selectedCount');
    const selectedList = document.getElementById('selectedSymptoms');
    const analyzeBtn = document.getElementById('analyzeBtn');

    if (selectedCount) {
        selectedCount.textContent = appState.selectedSymptoms.length;
    }

    if (analyzeBtn) {
        analyzeBtn.disabled = appState.selectedSymptoms.length === 0;
    }

    if (selectedList && medicalData.symptoms) {
        selectedList.innerHTML = '';
        appState.selectedSymptoms.forEach(symptomKey => {
            const symptomName = symptomKey
                .split('_')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
            
            const symptom = medicalData.symptoms[symptomKey];
            if (symptom) {
                const tag = document.createElement('span');
                tag.className = 'symptom-tag';
                tag.innerHTML = `
                    ${symptomName}
                    <button class="tag-close" data-symptom="${symptomKey}">×</button>
                `;
                
                // Add event listener to close button
                const closeBtn = tag.querySelector('.tag-close');
                closeBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    removeSymptomFromSelection(symptomKey);
                });
                
                selectedList.appendChild(tag);
            }
        });
    }
}

/**
 * Remove symptom from selection
 */
function removeSymptomFromSelection(symptomKey) {
    appState.selectedSymptoms = appState.selectedSymptoms.filter(s => s !== symptomKey);
    const checkbox = document.getElementById(`symptom-${symptomKey}`);
    if (checkbox) {
        checkbox.checked = false;
    }
    updateSelectedSymptoms();
}

/**
 * Handle analyze symptoms button click
 */
async function handleAnalyzeSymptoms() {
    if (appState.selectedSymptoms.length === 0) {
        helpers.showToast('Please select at least one symptom', 'error');
        return;
    }

    // Show loading page with animation
    router.navigate('loading');
    
    // Simulate analysis delay (show loading UI)
    await new Promise(resolve => setTimeout(resolve, 2000));

    try {
        // Perform AI analysis based on selected symptoms
        const analysisResults = performAIAnalysis(appState.selectedSymptoms);
        
        // Store results in appState
        appState.analysisResults = analysisResults;

        // Save analysis to backend
        await saveAnalysisToBackend(analysisResults);

        // Display results
        displayAnalysisResults(analysisResults);

        // Navigate to results page
        router.navigate('results');
        
        helpers.showToast('Analysis complete! ✅', 'success');

    } catch (error) {
        console.error('Analysis error:', error);
        helpers.showToast('Error during analysis: ' + error.message, 'error');
        router.navigate('symptoms');
    }
}

/**
 * Perform AI analysis on selected symptoms
 */
function performAIAnalysis(selectedSymptomKeys) {
    const diseases = medicalData.diseases || {};
    const symptoms = medicalData.symptoms || {};

    // Calculate disease scores based on symptom matches
    const diseaseScores = {};
    
    Object.entries(diseases).forEach(([diseaseKey, disease]) => {
        let score = 0;
        let matchedSymptoms = 0;

        // Check how many selected symptoms match this disease
        disease.symptoms.forEach(symptom => {
            if (selectedSymptomKeys.includes(symptom)) {
                matchedSymptoms++;
                // Use probability weight if available
                const weight = disease.probability_weights?.[symptom] || 0.5;
                score += weight;
            }
        });

        // Calculate final score (0-100)
        if (matchedSymptoms > 0) {
            diseaseScores[diseaseKey] = {
                disease: disease,
                score: Math.min(100, (score / disease.symptoms.length) * 100),
                matchedSymptoms: matchedSymptoms,
                confidence: Math.min(100, (matchedSymptoms / disease.symptoms.length) * 100)
            };
        }
    });

    // Sort by score and get top 5
    const topDiseases = Object.entries(diseaseScores)
        .sort((a, b) => b[1].score - a[1].score)
        .slice(0, 5)
        .map(([key, data]) => ({
            key: key,
            ...data.disease,
            matchScore: Math.round(data.score),
            confidence: Math.round(data.confidence)
        }));

    // Check for emergency conditions
    const emergencySymptoms = ['chest_pain', 'shortness_of_breath', 'confusion'];
    const hasEmergency = selectedSymptomKeys.some(s => emergencySymptoms.includes(s));

    return {
        symptoms: selectedSymptomKeys,
        diagnosis: topDiseases,
        emergency: hasEmergency,
        emergencyMessage: hasEmergency ? '⚠️ Symptoms suggest a serious condition. Please seek immediate medical attention!' : null,
        timestamp: new Date().toISOString()
    };
}

/**
 * Save analysis to backend
 */
async function saveAnalysisToBackend(analysisResults) {
    try {
        // Extract medicines and remedies from diagnosis
        const medicines = new Map();
        const remedies = new Set();

        analysisResults.diagnosis.forEach(diagnosis => {
            // Collect medicines
            if (diagnosis.medicines) {
                diagnosis.medicines.forEach(med => {
                    medicines.set(med.name, med);
                });
            }

            // Collect home remedies
            if (diagnosis.homeRemedies) {
                diagnosis.homeRemedies.forEach(r => remedies.add(r));
            }
        });

        const analysisData = {
            symptoms: analysisResults.symptoms,
            diagnosisResults: analysisResults.diagnosis.map(d => ({
                disease: d.name,
                hindi: d.hindi,
                severity: d.severity,
                matchScore: d.matchScore,
                confidence: d.confidence
            })),
            recommendedMedicines: Array.from(medicines.values()),
            homeRemedies: Array.from(remedies),
            emergencyFlag: analysisResults.emergency,
            emergencyMessage: analysisResults.emergencyMessage
        };

        // Call backend API (relative URL — works on any host)
        const response = await fetch('/api/analysis', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authManager.getToken()}`
            },
            body: JSON.stringify(analysisData)
        });

        if (!response.ok) {
            console.warn('Failed to save analysis to backend, displaying results locally');
        }

    } catch (error) {
        console.warn('Analysis save error (local display will continue):', error);
    }
}

/**
 * Display analysis results on the results page
 */
function displayAnalysisResults(analysisResults) {
    // Show emergency alert if needed
    const emergencyAlert = document.getElementById('emergencyAlert');
    const emergencyMessage = document.getElementById('emergencyMessage');
    
    if (analysisResults.emergency) {
        if (emergencyAlert) emergencyAlert.classList.remove('hidden');
        if (emergencyMessage) emergencyMessage.textContent = analysisResults.emergencyMessage;
    } else {
        if (emergencyAlert) emergencyAlert.classList.add('hidden');
    }

    // Display diagnosis results
    const diagnosisResults = document.getElementById('diagnosisResults');
    if (diagnosisResults) {
        diagnosisResults.innerHTML = '';
        
        analysisResults.diagnosis.forEach((diagnosis, index) => {
            const diagnosisCard = document.createElement('div');
            diagnosisCard.className = `diagnosis-card ${index === 0 ? 'primary' : ''}`;
            diagnosisCard.innerHTML = `
                <div class="diagnosis-header">
                    <div class="diagnosis-rank">#${index + 1}</div>
                    <div class="diagnosis-info">
                        <h4>${diagnosis.name}</h4>
                        <p class="diagnosis-hindi">${diagnosis.hindi}</p>
                    </div>
                    <div class="diagnosis-score">
                        <div class="score-circle" style="background: conic-gradient(#4a9eff ${diagnosis.matchScore * 3.6}deg, #ccc 0)">
                            <div class="score-text" style="color: #1a1a1a;">${diagnosis.matchScore}%</div>
                        </div>
                    </div>
                </div>
                <div class="diagnosis-meta">
                    <div class="meta-item">
                        <span>Severity:</span>
                        <span class="severity-badge severity-${diagnosis.severity}">${diagnosis.severity}</span>
                    </div>
                    <div class="meta-item">
                        <span>Confidence:</span>
                        <span>${diagnosis.confidence}%</span>
                    </div>
                </div>
                ${diagnosis.description ? `<p class="diagnosis-description">${diagnosis.description}</p>` : ''}
            `;
            diagnosisResults.appendChild(diagnosisCard);
        });
    }

    // Display medicines
    const medicineGrid = document.getElementById('medicineGrid');
    if (medicineGrid) {
        medicineGrid.innerHTML = '';
        const medicinesSet = new Set();
        
        // Collect all medicine keys from diagnosis results
        analysisResults.diagnosis.forEach(diagnosis => {
            if (diagnosis.medicines && Array.isArray(diagnosis.medicines)) {
                diagnosis.medicines.forEach(medKey => {
                    medicinesSet.add(medKey);
                });
            }
        });

        if (medicinesSet.size === 0) {
            medicineGrid.innerHTML = '<p class="no-results">No specific medicines recommended</p>';
        } else {
            medicinesSet.forEach(medKey => {
                const medicine = medicalData.medicines?.[medKey];
                if (medicine) {
                    // Initialize quantity if not exists
                    if (!appState.medicineQuantities[medicine.name]) {
                        appState.medicineQuantities[medicine.name] = 1;
                    }
                    
                    const medCard = document.createElement('div');
                    medCard.className = 'medicine-card';
                    const currentQty = appState.medicineQuantities[medicine.name];
                    medCard.innerHTML = `
                        <div class="medicine-header">
                            <h5>${medicine.name}</h5>
                            <span class="medicine-type">${medicine.generic_names?.[0] || 'Medicine'}</span>
                        </div>
                        <p class="medicine-dosage"><strong>Dosage:</strong> ${medicine.adult_dosage || 'As prescribed'}</p>
                        <p class="medicine-description"><strong>₹${medicine.price_range}</strong></p>
                        <p class="medicine-precautions"><small>${medicine.precautions || ''}</small></p>
                        <div class="medicine-actions">
                            <div class="quantity-selector">
                                <button class="qty-btn qty-dec-med" data-medicine="${medicine.name}">−</button>
                                <span class="qty-display" data-medicine="${medicine.name}">${currentQty}</span>
                                <button class="qty-btn qty-inc-med" data-medicine="${medicine.name}">+</button>
                            </div>
                            <button class="btn btn--small add-med-btn" data-medicine="${medicine.name}" data-price="100">
                                Add to Cart
                            </button>
                        </div>
                    `;
                    medicineGrid.appendChild(medCard);
                    
                    // Attach event listeners to avoid CSP violations
                    medCard.querySelector('.qty-dec-med')?.addEventListener('click', () => {
                        decrementMedicineQuantity(medicine.name);
                    });
                    medCard.querySelector('.qty-inc-med')?.addEventListener('click', () => {
                        incrementMedicineQuantity(medicine.name);
                    });
                    medCard.querySelector('.add-med-btn')?.addEventListener('click', () => {
                        addMedicineToCart(medicine.name, 100);
                    });
                }
            });
        }
    }

    // Display home remedies
    const remedyList = document.getElementById('remedyList');
    if (remedyList) {
        remedyList.innerHTML = '';
        const remediesSet = new Set();
        
        analysisResults.diagnosis.forEach(diagnosis => {
            if (diagnosis.homeRemedies && Array.isArray(diagnosis.homeRemedies)) {
                diagnosis.homeRemedies.forEach(r => remediesSet.add(r));
            }
        });

        if (remediesSet.size === 0) {
            remedyList.innerHTML = '<p class="no-results">No home remedies available</p>';
        } else {
            remediesSet.forEach(remedy => {
                const remedyItem = document.createElement('div');
                remedyItem.className = 'remedy-item';
                remedyItem.innerHTML = `
                    <div class="remedy-icon">🏠</div>
                    <div class="remedy-content">
                        <h5>${remedy}</h5>
                    </div>
                    <div class="remedy-check">✓</div>
                `;
                remedyList.appendChild(remedyItem);
            });
        }
    }

    // Update cart count display - show total quantity
    const cartItemCount = document.getElementById('cartItemCount');
    if (cartItemCount) {
        cartItemCount.textContent = appState.cart.reduce((sum, item) => sum + item.quantity, 0);
    }
    
    // Update Review & Place Order button visibility
    updateReviewOrderButton();

    // Add event listeners to action buttons
    const newAnalysisBtn = document.getElementById('newAnalysisBtn');
    if (newAnalysisBtn) {
        newAnalysisBtn.addEventListener('click', handleNewAnalysis);
    }

    const viewCartBtn = document.getElementById('viewCartBtn');
    if (viewCartBtn) {
        viewCartBtn.addEventListener('click', handleViewCart);
    }

    const reviewOrderBtn = document.getElementById('reviewOrderBtn');
    if (reviewOrderBtn) {
        reviewOrderBtn.addEventListener('click', handleViewCart);
    }
}

/**
 * Increment medicine quantity
 */
function incrementMedicineQuantity(medicineName) {
    if (!appState.medicineQuantities[medicineName]) {
        appState.medicineQuantities[medicineName] = 1;
    }
    appState.medicineQuantities[medicineName]++;
    updateMedicineQuantityDisplay(medicineName);
}

/**
 * Decrement medicine quantity
 */
function decrementMedicineQuantity(medicineName) {
    if (!appState.medicineQuantities[medicineName]) {
        appState.medicineQuantities[medicineName] = 1;
    }
    if (appState.medicineQuantities[medicineName] > 1) {
        appState.medicineQuantities[medicineName]--;
        updateMedicineQuantityDisplay(medicineName);
    }
}

/**
 * Update medicine quantity display
 */
function updateMedicineQuantityDisplay(medicineName) {
    const qtyDisplay = document.querySelector(`span[data-medicine="${medicineName}"]`);
    if (qtyDisplay) {
        qtyDisplay.textContent = appState.medicineQuantities[medicineName];
    }
}

/**
 * Add medicine to cart
 */
function addMedicineToCart(medicineName, price) {
    const quantity = appState.medicineQuantities[medicineName] || 1;
    
    // Check if medicine already in cart
    const existingItem = appState.cart.find(item => item.name === medicineName);
    
    if (existingItem) {
        // Update quantity if already in cart
        existingItem.quantity += quantity;
        helpers.showToast(`${medicineName} quantity updated in cart! ✅`, 'success');
    } else {
        // Add new item to cart
        const item = {
            id: Date.now(),
            name: medicineName,
            price: price,
            quantity: quantity,
            addedAt: new Date().toISOString()
        };
        appState.cart.push(item);
        helpers.showToast(`${medicineName} (Qty: ${quantity}) added to cart! ✅`, 'success');
    }
    
    // Persist the cart to localStorage so it survives page navigation/refresh
    saveCartToStorage();

    // Reset quantity selector to 1
    appState.medicineQuantities[medicineName] = 1;
    updateMedicineQuantityDisplay(medicineName);

    // Update cart count in navbar
    const cartItemCount = document.getElementById('cartItemCount');
    if (cartItemCount) {
        cartItemCount.textContent = appState.cart.reduce((sum, item) => sum + item.quantity, 0);
    }

    // Update Review & Place Order button visibility
    updateReviewOrderButton();

    // Redirect the user to the cart page so they can review and check out
    setTimeout(() => router.navigate('cart'), 350);
}

/**
 * Handle new analysis button
 */
function handleNewAnalysis() {
    // Reset selected symptoms
    appState.selectedSymptoms = [];
    appState.analysisResults = null;

    // Uncheck all checkboxes
    document.querySelectorAll('.symptom-check').forEach(checkbox => {
        checkbox.checked = false;
    });

    // Reset selected symptoms display
    updateSelectedSymptoms();

    // Navigate to symptoms page
    router.navigate('symptoms');
    
    helpers.showToast('Ready for new analysis! ✅', 'info');
}

function displayCart() {
    // Update cart count in results page
    const cartItemCount = document.getElementById('cartItemCount');
    if (cartItemCount) {
        cartItemCount.textContent = appState.cart.reduce((sum, item) => sum + item.quantity, 0);
    }
    
    const cartItemsContainer = document.getElementById('cartItems');
    const emptyCart = document.getElementById('emptyCart');
    const cartSummary = document.getElementById('cartSummary');
    const totalItems = document.getElementById('totalItems');
    const totalAmount = document.getElementById('totalAmount');
    if (appState.cart.length === 0) {
        if (cartItemsContainer) cartItemsContainer.innerHTML = '';
        if (emptyCart) emptyCart.classList.remove('hidden');
        if (cartSummary) cartSummary.classList.add('hidden');
    } else {
        if (emptyCart) emptyCart.classList.add('hidden');
        if (cartSummary) cartSummary.classList.remove('hidden');
        if (cartItemsContainer) {
            cartItemsContainer.innerHTML = '';
            let totalQty = 0, totalPrice = 0;
            appState.cart.forEach((item, i) => {
                totalQty += item.quantity;
                totalPrice += item.quantity * 100;
                const div = document.createElement('div');
                div.className = 'cart-item';
                div.id = 'cart-item-' + i;
                div.innerHTML = '<div class="cart-item-info"><h4>' + item.name + '</h4><p>₹100</p></div>' +
                    '<div class="cart-item-qty"><button class="qty-btn cart-qty-dec" data-index="' + i + '">−</button>' +
                    '<span class="qty-display">' + item.quantity + '</span>' +
                    '<button class="qty-btn cart-qty-inc" data-index="' + i + '">+</button></div>' +
                    '<div>₹' + (item.quantity * 100) + '</div>' +
                    '<button class="btn btn--sm remove-cart-btn" data-index="' + i + '">Remove</button>';
                cartItemsContainer.appendChild(div);
                
                // Add event listeners
                div.querySelector('.cart-qty-dec')?.addEventListener('click', function() {
                    updateCartItemQuantity(i, -1);
                });
                div.querySelector('.cart-qty-inc')?.addEventListener('click', function() {
                    updateCartItemQuantity(i, 1);
                });
                div.querySelector('.remove-cart-btn')?.addEventListener('click', function() {
                    removeFromCart(i);
                });
            });
            if (totalItems) totalItems.textContent = totalQty;
            if (totalAmount) totalAmount.textContent = '₹' + totalPrice;
        }
    }
}

function updateCartItemQuantity(i, c) {
    if (appState.cart[i]) {
        appState.cart[i].quantity += c;
        if (appState.cart[i].quantity <= 0) {
            removeFromCart(i);
        } else {
            saveCartToStorage();
            displayCart();
            updateReviewOrderButton();
        }
    }
}

function removeFromCart(i) {
    if (appState.cart[i]) {
        const name = appState.cart[i].name;
        appState.cart.splice(i, 1);
        saveCartToStorage();
        helpers.showToast(name + ' removed', 'info');
        displayCart();
        updateReviewOrderButton();
    }
}

/**
 * "Proceed to Checkout" — only NAVIGATES to the checkout page.
 * The order is NOT placed here; that happens after the form is submitted.
 */
function handleCheckout() {
    if (appState.cart.length === 0) {
        helpers.showToast('Your cart is empty.', 'error');
        return;
    }
    router.navigate('checkout');
}

/**
 * Render the order summary on the checkout page and pre-fill any saved
 * delivery info from the user's last order or their account.
 */
function initializeCheckoutPage() {
    if (appState.cart.length === 0) {
        helpers.showToast('Your cart is empty.', 'info');
        router.navigate('cart');
        return;
    }

    const itemsBox = document.getElementById('checkoutItems');
    const subtotalEl = document.getElementById('checkoutSubtotal');
    const totalEl = document.getElementById('checkoutTotal');

    if (itemsBox) {
        let subtotal = 0;
        itemsBox.innerHTML = appState.cart.map(item => {
            const line = item.quantity * 100;
            subtotal += line;
            return `
                <div class="checkout-item">
                    <div class="checkout-item-name">${item.name}</div>
                    <div class="checkout-item-qty">× ${item.quantity}</div>
                    <div class="checkout-item-line">₹${line}</div>
                </div>
            `;
        }).join('');
        if (subtotalEl) subtotalEl.textContent = '₹' + subtotal;
        if (totalEl) totalEl.textContent = '₹' + subtotal;
    }

    // Pre-fill the delivery form from the user account or previous checkout
    const fullNameInput = document.getElementById('checkoutFullName');
    const addressInput = document.getElementById('checkoutAddress');
    const phoneInput = document.getElementById('checkoutPhone');

    let saved = {};
    try {
        saved = JSON.parse(localStorage.getItem(CHECKOUT_STORAGE_KEY) || '{}');
    } catch {}
    const user = authManager.getCurrentUser() || {};

    if (fullNameInput && !fullNameInput.value) {
        fullNameInput.value = saved.fullName || user.fullName || user.username || '';
    }
    if (addressInput && !addressInput.value) {
        addressInput.value = saved.address || user.address || '';
    }
    if (phoneInput && !phoneInput.value) {
        phoneInput.value = saved.phone || user.phone || '';
    }

    // Wire up the form (idempotent — replace handler each time)
    const form = document.getElementById('checkoutForm');
    if (form && !form.dataset.bound) {
        form.addEventListener('submit', placeOrderFromForm);
        form.dataset.bound = '1';
    }

    // Toggle card-details panel based on payment method
    const cardBox = document.getElementById('cardDetails');
    const updateCardVisibility = () => {
        const selected = document.querySelector('input[name="payment"]:checked')?.value;
        if (cardBox) cardBox.classList.toggle('hidden', selected !== 'card');
    };
    document.querySelectorAll('input[name="payment"]').forEach(r => {
        if (!r.dataset.bound) {
            r.addEventListener('change', updateCardVisibility);
            r.dataset.bound = '1';
        }
    });
    updateCardVisibility();
}

/**
 * Validate the form, place the order in the database (so it shows up in
 * the admin dashboard with revenue), clear the cart, navigate to
 * confirmation.
 */
async function placeOrderFromForm(e) {
    e.preventDefault();

    const fullName = document.getElementById('checkoutFullName')?.value.trim();
    const address = document.getElementById('checkoutAddress')?.value.trim();
    const phone = document.getElementById('checkoutPhone')?.value.trim();

    if (!fullName) { helpers.showToast('Please enter your full name.', 'error'); return; }
    if (!address || address.length < 10) {
        helpers.showToast('Please enter a complete delivery address.', 'error'); return;
    }
    if (!/^[0-9]{10}$/.test(phone || '')) {
        helpers.showToast('Please enter a valid 10-digit phone number.', 'error'); return;
    }
    if (appState.cart.length === 0) {
        helpers.showToast('Your cart is empty.', 'error'); return;
    }

    // Payment method
    const paymentMethod = document.querySelector('input[name="payment"]:checked')?.value || 'cod';
    if (paymentMethod === 'card') {
        const num = (document.getElementById('cardNumber')?.value || '').replace(/\s+/g, '');
        const exp = document.getElementById('cardExpiry')?.value.trim();
        const cvv = document.getElementById('cardCvv')?.value.trim();
        if (!/^[0-9]{12,19}$/.test(num)) {
            helpers.showToast('Please enter a valid card number.', 'error'); return;
        }
        if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(exp || '')) {
            helpers.showToast('Card expiry must be in MM/YY format.', 'error'); return;
        }
        if (!/^[0-9]{3,4}$/.test(cvv || '')) {
            helpers.showToast('Please enter a valid CVV.', 'error'); return;
        }
    }

    const submitBtn = e.target?.querySelector('button[type="submit"]');
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Placing order...'; }

    const totalAmount = appState.cart.reduce((s, i) => s + i.quantity * 100, 0);

    // Save the delivery info for next time
    try {
        localStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify({ fullName, address, phone }));
    } catch {}

    let savedOrder = null;
    const token = (typeof authManager !== 'undefined') ? authManager.getToken() : null;

    if (token) {
        // Send the order to the backend so it lands in the orders table and
        // shows up in the admin dashboard's "Orders" + "Revenue" stats.
        try {
            const resp = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    fullName,
                    deliveryAddress: address,
                    phone,
                    paymentMethod,
                    items: appState.cart.map(i => ({
                        medicine_name: i.name,
                        dosage: i.dosage || '',
                        quantity: i.quantity,
                        price_per_unit: 100
                    }))
                })
            });
            const data = await resp.json().catch(() => ({}));
            if (!resp.ok) {
                throw new Error(data.error || data.message || `HTTP ${resp.status}`);
            }
            savedOrder = data.order;
        } catch (err) {
            console.error('Failed to save order to backend:', err);
            helpers.showToast(`Order could not be saved: ${err.message}`, 'error');
            if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Place Order'; }
            return;
        }
    } else {
        helpers.showToast('Please log in to place a real order.', 'error');
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Place Order'; }
        return;
    }

    // Build a normalized order object for the confirmation page
    const order = {
        id: savedOrder?.id || Date.now(),
        orderNumber: savedOrder?.orderNumber,
        items: appState.cart.map(i => ({ name: i.name, quantity: i.quantity })),
        totalAmount: savedOrder?.totalAmount ?? totalAmount,
        status: savedOrder?.status || 'pending',
        delivery: { fullName, address, phone },
        paymentMethod: savedOrder?.paymentMethod || paymentMethod,
        createdAt: savedOrder?.createdAt || new Date().toISOString(),
        estimatedDelivery: savedOrder?.estimatedDelivery
    };
    appState.orders.push(order);

    // Clear the cart
    appState.cart = [];
    saveCartToStorage();

    // Render the confirmation page with this order
    renderConfirmation(order);

    helpers.showToast('Order placed successfully! 🎉', 'success');
    router.navigate('confirmation');
}

/**
 * Populate the confirmation page with the latest order's details.
 */
/**
 * Fetch the logged-in user's orders and render them on the My Orders page,
 * with a status timeline so they can track progress.
 */
async function loadUserOrders() {
    const list = document.getElementById('ordersList');
    if (!list) return;
    list.innerHTML = '<div class="empty-state"><em>Loading your orders…</em></div>';

    const token = (typeof authManager !== 'undefined') ? authManager.getToken() : null;
    if (!token) {
        list.innerHTML = '<div class="empty-state"><em>Please log in to view your orders.</em></div>';
        return;
    }

    try {
        const resp = await fetch('/api/orders', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || `HTTP ${resp.status}`);

        const orders = data.orders || [];
        if (orders.length === 0) {
            list.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">📭</div>
                    <p>You haven't placed any orders yet.</p>
                    <button class="btn btn--primary" onclick="router.navigate('symptoms')">Start an analysis</button>
                </div>`;
            return;
        }

        const STAGES = ['pending', 'confirmed', 'shipped', 'delivered'];
        const STAGE_LABELS = {
            pending: 'Order Placed',
            confirmed: 'Confirmed',
            shipped: 'Shipped',
            delivered: 'Delivered'
        };
        const STAGE_ICONS = {
            pending: '📝',
            confirmed: '✅',
            shipped: '🚚',
            delivered: '📦'
        };

        list.innerHTML = orders.map(o => {
            const cancelled = o.status === 'cancelled';
            const currentIdx = cancelled ? -1 : STAGES.indexOf(o.status);
            const eta = o.estimatedDelivery ? new Date(o.estimatedDelivery)
                                            : new Date(Date.now() + 5 * 86400000);
            const placed = new Date(o.createdAt).toLocaleString('en-IN', {
                day: 'numeric', month: 'short', year: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });

            const timeline = cancelled
                ? `<div class="track-cancelled">❌ This order was cancelled.</div>`
                : `
                <div class="track-timeline">
                    ${STAGES.map((stage, idx) => {
                        const reached = idx <= currentIdx;
                        const active = idx === currentIdx;
                        return `
                            <div class="track-step ${reached ? 'done' : ''} ${active ? 'active' : ''}">
                                <div class="track-dot">${reached ? STAGE_ICONS[stage] : idx + 1}</div>
                                <div class="track-label">${STAGE_LABELS[stage]}</div>
                            </div>
                            ${idx < STAGES.length - 1
                                ? `<div class="track-line ${idx < currentIdx ? 'done' : ''}"></div>`
                                : ''}
                        `;
                    }).join('')}
                </div>`;

            return `
                <div class="order-card" data-order-id="${o.id}">
                    <div class="order-card-head">
                        <div>
                            <div class="order-no">${o.orderNumber || ('#' + String(o.id).slice(0,8))}</div>
                            <div class="order-meta">Placed ${placed}</div>
                        </div>
                        <div class="order-card-right">
                            <div class="order-total">₹${o.totalAmount}</div>
                            <span class="status-pill status-${o.status}">${o.status}</span>
                        </div>
                    </div>

                    ${timeline}

                    <div class="order-card-foot">
                        <div>
                            <strong>📍 Delivery:</strong>
                            <span class="muted">${o.deliveryAddress || '—'}</span>
                        </div>
                        <div>
                            <strong>📅 ETA:</strong>
                            <span class="muted">${eta.toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</span>
                        </div>
                        <button class="btn btn--sm btn--secondary view-my-items" data-order-id="${o.id}">
                            View items
                        </button>
                    </div>

                    <div class="order-items-inline hidden" data-items-for="${o.id}">
                        <em>Loading items…</em>
                    </div>
                </div>
            `;
        }).join('');

        // Wire "view items" toggles for each order
        list.querySelectorAll('.view-my-items').forEach(btn => {
            btn.addEventListener('click', async () => {
                const id = btn.dataset.orderId;
                const box = list.querySelector(`.order-items-inline[data-items-for="${id}"]`);
                if (!box) return;
                if (!box.classList.contains('hidden')) {
                    box.classList.add('hidden');
                    btn.textContent = 'View items';
                    return;
                }
                box.classList.remove('hidden');
                btn.textContent = 'Hide items';
                try {
                    const r = await fetch(`/api/orders/${id}`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    const d = await r.json();
                    if (!r.ok) throw new Error(d.error || `HTTP ${r.status}`);
                    const items = d.order.items || [];
                    box.innerHTML = items.length === 0
                        ? '<em>No items</em>'
                        : items.map(i =>
                            `<div class="order-item-line">
                                <span>${i.medicineName}</span>
                                <span>× ${i.quantity}</span>
                                <span>₹${i.pricePerUnit}</span>
                                <span><strong>₹${i.subtotal}</strong></span>
                            </div>`
                        ).join('');
                } catch (err) {
                    box.innerHTML = `<em style="color:#c33">${err.message}</em>`;
                }
            });
        });
    } catch (err) {
        console.error('Failed to load orders:', err);
        list.innerHTML = `<div class="empty-state"><em style="color:#c33">Failed to load orders: ${err.message}</em></div>`;
    }
}

function renderConfirmation(order) {
    const summary = document.getElementById('orderSummary');
    if (summary) {
        const itemsHtml = order.items.map(i =>
            `<div class="summary-row"><span>${i.name} × ${i.quantity}</span><span>₹${i.quantity * 100}</span></div>`
        ).join('');
        const idLabel = order.orderNumber || ('#' + String(order.id).slice(0, 8));
        const payLabel = order.paymentMethod === 'card' ? 'Card' : 'Cash on Delivery';
        const payIcon = order.paymentMethod === 'card' ? '💳' : '💰';
        summary.innerHTML = `
            <div class="confirm-block">
                <strong>Order ID:</strong> ${idLabel}
            </div>
            <div class="confirm-block">
                <strong>Deliver to:</strong><br>
                ${order.delivery.fullName}<br>
                ${order.delivery.address}<br>
                📞 ${order.delivery.phone}
            </div>
            <div class="confirm-block">
                <strong>Payment:</strong> ${payIcon} ${payLabel}
            </div>
            <div class="confirm-block">
                <strong>Items:</strong>
                ${itemsHtml}
                <div class="summary-row total">
                    <span>Total:</span>
                    <span>₹${order.totalAmount}</span>
                </div>
            </div>
        `;
    }
    const dateEl = document.getElementById('deliveryDate');
    if (dateEl) {
        const eta = order.estimatedDelivery ? new Date(order.estimatedDelivery) : (() => {
            const d = new Date(); d.setDate(d.getDate() + 5); return d;
        })();
        dateEl.textContent = eta.toLocaleDateString('en-IN', {
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
        });
    }
}

/**
 * Handle view cart button
 */
function handleViewCart() {
    displayCart();
    router.navigate('cart');
}

function updateReviewOrderButton() {
    const proceedSection = document.getElementById('proceedToCartSection');
    if (proceedSection) {
        if (appState.cart.length > 0) {
            proceedSection.classList.remove('hidden');
        } else {
            proceedSection.classList.add('hidden');
        }
    }
}

// ============================================
// INITIALIZATION
// ============================================

async function initializeApp() {
    console.log('🚀 Initializing AI Doctor Application...');

    // Check authentication status
    const authStatus = await authManager.checkAuthentication();
    
    // Update navbar
    updateNavbar();

    // Initialize age dropdown
    initializeAgeDropdown();

    // Initialize navbar listeners
    initializeNavbar();

    // Initialize modal listeners
    initializeModals();
    
    // Initialize symptoms page interactions
    initializeSymptomsPage();
    initializeSymptomsPageInteractions();

    // Initialize checkout button
    document.getElementById('checkoutBtn')?.addEventListener('click', handleCheckout);

    // Confirmation page action buttons
    document.getElementById('newOrderBtn')?.addEventListener('click', () => {
        handleNewAnalysis();
    });
    document.getElementById('trackOrderBtn')?.addEventListener('click', () => {
        router.navigate('orders');
    });

    // Navbar "My Orders" button
    document.getElementById('ordersBtn')?.addEventListener('click', () => {
        router.navigate('orders');
    });

    // Expose checkout/cart/orders init to the router (used when navigating)
    window.initializeCheckoutPage = initializeCheckoutPage;
    window.displayCart = displayCart;
    window.loadUserOrders = loadUserOrders;

    // Expose chatbot cart-add so chatbot.js can call it without circular imports
    window.addMedicineFromChat = function(medicineName) {
        const name = medicineName.trim();
        const price = 100;
        const existing = appState.cart.find(i => i.name === name);
        if (existing) {
            existing.quantity += 1;
            helpers.showToast(`${name} quantity updated in cart! ✅`, 'success');
        } else {
            appState.cart.push({ id: Date.now(), name, price, quantity: 1, addedAt: new Date().toISOString() });
            helpers.showToast(`${name} added to cart! 🛒`, 'success');
        }
        saveCartToStorage();
        const badge = document.getElementById('cartItemCount');
        if (badge) badge.textContent = appState.cart.reduce((s, i) => s + i.quantity, 0);
        updateReviewOrderButton();
    };

    // Sync the navbar cart count from the persisted cart on load
    saveCartToStorage();

    // Initialize the floating chatbot widget
    window.chatbot?.init();

    // Initialize report scanner & admin dashboard listeners up front
    window.reportScanner?.init();
    window.adminDashboard?.initListeners();

    // Determine which page to show
    if (authStatus.isAuthenticated) {
        console.log('✅ User authenticated, redirecting to symptoms page');
        router.navigate('symptoms');
    } else {
        console.log('ℹ️ User not authenticated, showing landing page');
        router.navigate('landing');
    }

    console.log('✅ Application initialized successfully');
}

// ============================================
// START APP ON DOCUMENT READY
// ============================================

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    initializeApp();
}

// Export for debugging
window.appState = appState;
window.authManager = authManager;
window.router = router;
