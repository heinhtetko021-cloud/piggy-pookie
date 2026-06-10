// 🔥 Firebase Configuration
const firebaseConfig = {
    databaseURL: "https://pookie-wookie-28-default-rtdb.firebaseio.com/"
};

// app.js

// 🌐 Firebase REST API Endpoint URL
const DB_URL = "https://our-memory-world-default-rtdb.firebaseio.com";

const VALID_EMAIL = "ourlove@gmail.com";
const VALID_PASSWORD = "koekoandmay28526";

const loginScreen = document.getElementById('login-screen');
const mainDashboard = document.getElementById('main-dashboard');
const settingsModal = document.getElementById('settings-modal');
const btnLogin = document.getElementById('btn-login');

// Global Variables
let globalAnniDate = null; 
let currentHunger = 100; // 🔥 window variable အစား ပိုစိတ်ချရအောင် default value ပေးထားသည်

// --- 🔐 LOGIN SYSTEM ---
if (btnLogin) {
    btnLogin.addEventListener('click', () => {
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        if (email === VALID_EMAIL && password === VALID_PASSWORD) {
            loginScreen.classList.add('hidden');
            mainDashboard.classList.remove('hidden');
            localStorage.setItem('isLoggedIn', 'true');
            initApp();
        } else {
            alert("❌ Incorrect login credentials!");
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('isLoggedIn') === 'true') {
        if (loginScreen) loginScreen.classList.add('hidden');
        if (mainDashboard) mainDashboard.classList.remove('hidden');
        initApp();
    }
});

function initApp() {
    loadTheme();
    startLiveCounter(); // Live counter စတင်ပတ်စေခြင်း
    
    // 🔄 စာမျက်နှာစဖွင့်ချိန်တွင် ဒေတာများ ဆွဲယူခြင်း
    fetchAllData();
    
    // ⏳ ၅ စက္ကန့်တစ်ကြိမ် Auto-Sync
    setInterval(fetchAllData, 5000);
}

// --- 🔄 FETCH ALL DATA FROM FIREBASE REST API ---
async function fetchAllData() {
    try {
        const response = await fetch(`${DB_URL}/.json`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        
        if (!data) return;

        // ၁။ Couple Profile Sync
        if (data.coupleProfile) {
            const profile = data.coupleProfile;
            document.getElementById('couple-names').innerText = `👑 ${profile.myNickname} & ${profile.partnerNickname} 👑`;
            document.getElementById('view-anni').innerText = profile.anniDate;
            document.getElementById('view-my-bday').innerText = profile.myBday;
            document.getElementById('view-partner-bday').innerText = profile.partnerBday;
            
            // Counter အတွက် Local Variable ဆီ ပြောင်းသိမ်းခြင်း
            globalAnniDate = profile.anniDate; 

            const myMoodLabel = document.getElementById('my-mood-label');
            const partnerMoodLabel = document.getElementById('partner-mood-label');
            if (myMoodLabel) myMoodLabel.innerText = `${profile.myNickname}'s Mood:`;
            if (partnerMoodLabel) partnerMoodLabel.innerText = `${profile.partnerNickname}'s Mood:`;
            
            checkSpecialDays(profile);
        } else {
            if (settingsModal && localStorage.getItem('isLoggedIn') === 'true') {
                settingsModal.classList.remove('hidden');
            }
        }

        // ၂။ Love Letter Sync
        const letterDisplayZone = document.getElementById('letter-display-zone');
        if (letterDisplayZone) {
            letterDisplayZone.innerText = data.loveLetter ? `"${data.loveLetter}"` : "No letters dropped yet...";
        }

        // ၃။ Mood Tracker Sync
        const moods = data.moods || { myMood: '😊', partnerMood: '😊' };
        const selectMyMood = document.getElementById('select-my-mood');
        const selectPartnerMood = document.getElementById('select-partner-mood');
        if (selectMyMood && document.activeElement !== selectMyMood) selectMyMood.value = moods.myMood;
        if (selectPartnerMood && document.activeElement !== selectPartnerMood) selectPartnerMood.value = moods.partnerMood;
        updateMoodMatchText(moods.myMood, moods.partnerMood);

        // ၄။ Bucket List Sync
        renderBucketList(data.bucketList);

        // ၅။ Gallery Photos Sync
        renderPhotos(data.memoriesPhotos);

        // ၆။ Pet System Sync
        const hunger = data.petHunger !== undefined ? data.petHunger : 100;
        updatePetUI(hunger);

    } catch (error) {
        console.error("Error fetching data from Firebase:", error);
    }
}

// --- 🎨 PREMIUM THEME SYSTEM ---
window.changeTheme = function(themeName) {
    document.body.className = themeName;
    localStorage.setItem('premiumTheme', themeName);
};

function loadTheme() {
    const savedTheme = localStorage.getItem('premiumTheme') || 'theme-pink';
    document.body.className = savedTheme;
}

// --- 💌 PREMIUM LOVE LETTER SYSTEM ---
const btnSendLetter = document.getElementById('btn-send-letter');
const inputLetter = document.getElementById('input-letter');

if (btnSendLetter) {
    btnSendLetter.addEventListener('click', async () => {
        const text = inputLetter.value.trim();
        if(text) {
            await fetch(`${DB_URL}/loveLetter.json`, {
                method: 'PUT',
                body: JSON.stringify(text)
            });
            inputLetter.value = '';
            if (typeof confetti === 'function') confetti({ particleCount: 30, spread: 30 });
            fetchAllData();
        }
    });
}

// --- ⏳ PREMIUM LIVE LOVE COUNTER ---
function startLiveCounter() {
    setInterval(() => {
        const counterDisplay = document.getElementById('live-love-counter');
        if (!counterDisplay) return;

        if (globalAnniDate) {
            const startDate = new Date(globalAnniDate);
            const now = new Date();
            const diffTime = now - startDate;

            if (diffTime < 0) {
                counterDisplay.innerText = "Target date is set in the future!";
                return;
            }

            const totalSeconds = Math.floor(diffTime / 1000);
            const days = Math.floor(totalSeconds / (3600 * 24)); 
            const hours = Math.floor((totalSeconds % (3600 * 24)) / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            const seconds = totalSeconds % 60;

            counterDisplay.innerText = `💖 ${days} Days , ${hours} Hours , ${minutes} Mins , ${seconds} Secs 💖`;
        } else {
            counterDisplay.innerText = "Please update your profiles and configuration setup.";
        }
    }, 1000);
}

// --- ⚙️ PROFILE PROFILE SETUP ---
const btnEditSettings = document.getElementById('btn-edit-settings');
const btnSaveSettings = document.getElementById('btn-save-settings');

if (btnEditSettings) {
    btnEditSettings.addEventListener('click', async () => {
        settingsModal.classList.remove('hidden');
        try {
            const response = await fetch(`${DB_URL}/coupleProfile.json`);
            const savedData = await response.json();
            if (savedData) {
                document.getElementById('input-my-nickname').value = savedData.myNickname || '';
                document.getElementById('input-partner-nickname').value = savedData.partnerNickname || '';
                document.getElementById('input-anni-date').value = savedData.anniDate || '';
                document.getElementById('input-my-bday').value = savedData.myBday || '';
                document.getElementById('input-partner-bday').value = savedData.partnerBday || '';
            }
        } catch (err) {
            console.error("Error filling settings overlay:", err);
        }
    });
}

if (btnSaveSettings) {
    btnSaveSettings.addEventListener('click', async () => {
        const myNickname = document.getElementById('input-my-nickname').value.trim();
        const partnerNickname = document.getElementById('input-partner-nickname').value.trim();
        const anniDate = document.getElementById('input-anni-date').value;
        const myBday = document.getElementById('input-my-bday').value;
        const partnerBday = document.getElementById('input-partner-bday').value;

        if (!myNickname || !partnerNickname || !anniDate || !myBday || !partnerBday) {
            alert("❌ Please complete all profile configuration inputs");
            return;
        }

        const profileData = { myNickname, partnerNickname, anniDate, myBday, partnerBday };
        await fetch(`${DB_URL}/coupleProfile.json`, {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
        settingsModal.classList.add('hidden');
        fetchAllData();
    });
}

function checkSpecialDays(data) {
    const today = new Date();
    const todayMMDD = `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    const anniMMDD = data.anniDate ? data.anniDate.substring(5) : '';
    const myBdayMMDD = data.myBday ? data.myBday.substring(5) : '';
    const partnerBdayMMDD = data.partnerBday ? data.partnerBday.substring(5) : '';

    if (data.anniDate) {
        const anniTarget = new Date(today.getFullYear(), data.anniDate.substring(5,7) - 1, data.anniDate.substring(8,10));
        if (today > anniTarget) anniTarget.setFullYear(today.getFullYear() + 1);
        const diffDays = Math.ceil(Math.abs(anniTarget - today) / (1000 * 60 * 60 * 24));
        document.getElementById('days-left').innerText = diffDays;
    }

    if (todayMMDD === anniMMDD || todayMMDD === myBdayMMDD || todayMMDD === partnerBdayMMDD) {
        let textMessage = "🎉 Happy Special Day! Celebration Activated! ❤️";
        if (todayMMDD === anniMMDD) textMessage = "💑 Happy Anniversary Love! Celebrating our special milestone 🎉";
        else textMessage = "🎂 Happy Birthday Sweetheart! Let's celebrate together 🎁";
        
        const countdownText = document.getElementById('anni-countdown');
        if (countdownText) {
            countdownText.innerText = textMessage;
            countdownText.style.color = "var(--primary-color)";
        }
    }
}

// --- 📸 GALLERY SYSTEM WITH COMPRESSION ---
const imageUploader = document.getElementById('image-uploader');
if (imageUploader) {
    imageUploader.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                const img = new Image();
                img.src = event.target.result;
                img.onload = async function() {
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    
                    const maxWidth = 600; 
                    const scaleFactor = maxWidth / img.width;
                    canvas.width = maxWidth;
                    canvas.height = img.height * scaleFactor;
                    
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    const compressedBase64 = canvas.toDataURL('image/jpeg', 0.6); 
                    
                    await fetch(`${DB_URL}/memoriesPhotos.json`, {
                        method: 'POST',
                        body: JSON.stringify(compressedBase64)
                    });
                    
                    if (typeof confetti === 'function') confetti({ particleCount: 20 });
                    fetchAllData();
                };
            };
            reader.readAsDataURL(file);
        }
    });
}

// --- 📸 GALLERY SYSTEM WITH DELETE BUTTON ---
function renderPhotos(photosObject) {
    const photoGallery = document.getElementById('photo-gallery');
    if (!photoGallery) return;
    photoGallery.innerHTML = '';
    
    if (!photosObject) return;
    
    // Firebase ရဲ့ { key: photoUrl } Object ထဲက Key ရော Value ရော နှစ်ခုလုံးကို ယူပြီး Loop ပတ်မယ်
    Object.entries(photosObject).reverse().forEach(([photoId, photoUrl]) => {
        // Container block လေးတစ်ခု ဆောက်မယ် (ပုံနဲ့ ဖျက်တဲ့ခလုတ် အတူတူရှိနေအောင်)
        const photoWrapper = document.createElement('div');
        photoWrapper.className = 'gallery-wrapper';
        photoWrapper.style.position = 'relative'; // Button ကို ပုံပေါ်တင်ဖို့အတွက်
        photoWrapper.style.display = 'inline-block';

        // 📷 Image Element
        const imgElement = document.createElement('img');
        imgElement.src = photoUrl;
        imgElement.className = 'gallery-item';
        
        // ❌ Delete Button Element
        const deleteBtn = document.createElement('button');
        deleteBtn.innerHTML = '✕';
        deleteBtn.className = 'btn-delete-photo';
        
        // Button လေးကို CSS တိုက်ရိုက်ထည့်ပြီး အလှဆင်တာ (မင်း CSS ထဲ သွားမရေးချင်ရင် အဆင်ပြေအောင်)
        deleteBtn.style.position = 'absolute';
        deleteBtn.style.top = '10px';
        deleteBtn.style.right = '10px';
        deleteBtn.style.background = 'rgba(255, 77, 109, 0.85)'; // Pinkish/Red translucent
        deleteBtn.style.color = '#fff';
        deleteBtn.style.border = 'none';
        deleteBtn.style.borderRadius = '50%';
        deleteBtn.style.width = '28px';
        deleteBtn.style.height = '28px';
        deleteBtn.style.cursor = 'pointer';
        deleteBtn.style.fontWeight = 'bold';
        deleteBtn.style.display = 'flex';
        deleteBtn.style.alignItems = 'center';
        deleteBtn.style.justifyContent = 'center';
        deleteBtn.style.boxShadow = '0 2px 5px rgba(0,0,0,0.2)';
        deleteBtn.style.transition = '0.2s';

        // Hover Effect လေးပါ တစ်ခါတည်း ထည့်ပေးထားတယ်
        deleteBtn.onmouseover = () => deleteBtn.style.background = '#ff4d6d';
        deleteBtn.onmouseout = () => deleteBtn.style.background = 'rgba(255, 77, 109, 0.85)';

        // ခလုတ်နှိပ်ရင် Firebase ကနေ သွားဖျက်မယ့် Event
        deleteBtn.addEventListener('click', async () => {
            if (confirm("❤️ Are you sure you want to delete this sweet memory photo?")) {
                await deletePhotoItem(photoId);
            }
        });

        // Elements တွေကို တစ်ဆင့်ချင်း စုစည်းမယ်
        photoWrapper.appendChild(imgElement);
        photoWrapper.appendChild(deleteBtn);
        photoGallery.appendChild(photoWrapper);
    });
}

// 🌐 Firebase ထဲက ပုံကို လှမ်းဖျက်ပေးမယ့် Function အသစ်
window.deletePhotoItem = async function(photoId) {
    try {
        await fetch(`${DB_URL}/memoriesPhotos/${photoId}.json`, {
            method: 'DELETE'
        });
        // ဖျက်ပြီးရင် ဒေတာအသစ် ပြန်ဆွဲမယ်
        fetchAllData();
    } catch (error) {
        console.error("Error deleting photo:", error);
    }
};

// --- 🐱 PET SYSTEM ---
const petEmoji = document.getElementById('pet-emoji');
const petStatusText = document.getElementById('pet-status-text');

function updatePetUI(hunger) {
    if (!petEmoji || !petStatusText) return;
    if (hunger < 30) { 
        petEmoji.innerText = '🥺'; 
        petStatusText.innerText = 'Hungry! Feed me snacks!'; 
    } else { 
        petEmoji.innerText = '🐱'; 
        petStatusText.innerText = 'Happy and chilling'; 
    }
    currentHunger = hunger; // Global variable ထဲ တိုက်ရိုက်သိမ်းသည်
}

document.addEventListener('DOMContentLoaded', () => {
    const btnFeed = document.getElementById('btn-feed');
    const btnPing = document.getElementById('btn-ping');

    if (btnFeed) {
        btnFeed.addEventListener('click', async () => {
            let nextHunger = Math.min(currentHunger + 20, 100);
            await fetch(`${DB_URL}/petHunger.json`, {
                method: 'PUT',
                body: JSON.stringify(nextHunger)
            });
            if (typeof confetti === 'function') confetti({ particleCount: 20, spread: 30 });
            fetchAllData();
        });
    }
    if (btnPing) {
        btnPing.addEventListener('click', () => {
            if (typeof confetti === 'function') {
                confetti({ particleCount: 40, scalar: 2, spread: 50, emoji: '❤️' });
            }
            alert("❤️ Sent a cute reminder nudge to your partner! ❤️");
        });
    }
});

// Auto decrease hunger (Safeguarded & optimized against NaN)
setInterval(async () => {
    // currentHunger က ပုံမှန်နံပါတ်ဖြစ်ပြီး Login ဝင်ထားမှသာ Database ထဲ သွားနုတ်မည်
    if (localStorage.getItem('isLoggedIn') === 'true' && !isNaN(currentHunger) && currentHunger > 0) {
        let activeHunger = currentHunger - 1;
        await fetch(`${DB_URL}/petHunger.json`, {
            method: 'PUT',
            body: JSON.stringify(activeHunger)
        });
        // UI ကို တန်းပြီး update လုပ်ပေးခြင်းဖြင့် Realtime ပိုဆန်စေသည်
        updatePetUI(activeHunger);
    }
}, 30000);

// --- 📊 FEATURE 3: MOOD TRACKER LOGIC ---
const selectMyMood = document.getElementById('select-my-mood');
const selectPartnerMood = document.getElementById('select-partner-mood');

if (selectMyMood) {
    selectMyMood.addEventListener('change', async (e) => {
        await fetch(`${DB_URL}/moods/myMood.json`, {
            method: 'PUT',
            body: JSON.stringify(e.target.value)
        });
        if (typeof confetti === 'function') confetti({ particleCount: 15, spread: 20 });
        fetchAllData();
    });
}
if (selectPartnerMood) {
    selectPartnerMood.addEventListener('change', async (e) => {
        await fetch(`${DB_URL}/moods/partnerMood.json`, {
            method: 'PUT',
            body: JSON.stringify(e.target.value)
        });
        fetchAllData();
    });
}

function updateMoodMatchText(myMood, partnerMood) {
    const matchAlert = document.getElementById('mood-status-match');
    if (!matchAlert) return;

    if (myMood === '💖' && partnerMood === '💖') {
        matchAlert.innerText = "✨ Perfect Match! Both of you are head over heels today! ✨";
    } else if (myMood === '😤' || partnerMood === '😤') {
        matchAlert.innerText = "⚠️ Someone is grumpy! Time to send a sweet reminder or snack!";
    } else if (myMood === '🥺' || partnerMood === '🥺') {
        matchAlert.innerText = "💕 Longing connection alert: Send a hug note right away!";
    } else {
        matchAlert.innerText = "✨ Doing great! Keep sharing positive couple vibes! ✨";
    }
}

// --- 🗺️ FEATURE 5: BUCKET LIST LOGIC ---
const btnAddBucket = document.getElementById('btn-add-bucket');
const inputBucketItem = document.getElementById('input-bucket-item');

if (btnAddBucket && inputBucketItem) {
    btnAddBucket.addEventListener('click', async () => {
        const text = inputBucketItem.value.trim();
        if (text) {
            const id = Date.now();
            const newItem = { id: id, text: text, completed: false };
            await fetch(`${DB_URL}/bucketList/${id}.json`, {
                method: 'PUT',
                body: JSON.stringify(newItem)
            });
            inputBucketItem.value = '';
            fetchAllData();
        }
    });

    inputBucketItem.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') btnAddBucket.click();
    });
}

function renderBucketList(itemsObject) {
    const container = document.getElementById('bucket-list-container');
    if (!container) return;
    container.innerHTML = '';
    
    if (!itemsObject) return;

    Object.values(itemsObject).forEach(item => {
        const li = document.createElement('li');
        li.className = `bucket-item ${item.completed ? 'completed' : ''}`;
        
        // Fix inline onclick bug: passing string ID instead of object boolean
        li.innerHTML = `
            <div style="display:flex; align-items:center; gap:10px;">
                <input type="checkbox" class="bucket-checkbox" ${item.completed ? 'checked' : ''} onchange="toggleBucketItem('${item.id}', this.checked)">
                <span>${item.text}</span>
            </div>
            <button class="btn-delete-task" onclick="deleteBucketItem('${item.id}')">✕</button>
        `;
        container.appendChild(li);
    });
}

window.toggleBucketItem = async function(id, isChecked) {
    await fetch(`${DB_URL}/bucketList/${id}/completed.json`, {
        method: 'PUT',
        body: JSON.stringify(isChecked)
    });
    if (isChecked && typeof confetti === 'function') {
        confetti({ particleCount: 80, spread: 50, colors: ['#ff4d6d', '#d4af37'] });
    }
    fetchAllData();
};

window.deleteBucketItem = async function(id) {
    await fetch(`${DB_URL}/bucketList/${id}.json`, {
        method: 'DELETE'
    });
    fetchAllData();
};