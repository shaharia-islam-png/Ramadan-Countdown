// --- ভেরিয়েবল ডিক্লেয়ারেশন (আপনার মতোই) ---
const search = document.getElementById('search-section');
const main = document.getElementById('main-content');
const city1 = document.getElementById('city-input');
const country1 = document.getElementById('country-input');
const searchbtn = document.getElementById('search-btn');
const addbtn = document.getElementById('add-btn');
const loaction = document.getElementById('current-location');

const sehritime = document.getElementById('sehri-time-display');
const shours = document.getElementById('sehri-hours');
const sminutes = document.getElementById('sehri-minutes');
const sseconds = document.getElementById('sehri-seconds');

const iftartime = document.getElementById('iftar-time-display');
const ihours = document.getElementById('iftar-hours');
const iminutes = document.getElementById('iftar-minutes');
const iseconds = document.getElementById('iftar-seconds');

const audio = document.getElementById('iftar-audio');

let sehrihour = 0;
let sehriminute = 0;
let iftarhour = 0;
let iftarminute = 0;

let countinterval = null;


searchbtn.onclick = function() {
    document.querySelector('.title').textContent = "Ramadan Mubarak"; 

    const city = city1.value.trim();
    const country = country1.value.trim();

    if (city && country) {
        countdownToRamadan(city, country);
    } else {
        alert('Please enter both city and country.');
    }
};

addbtn.onclick = function() {
    showsearch();
}

async function countdownToRamadan(city, country) {
    const apiurl = `https://api.aladhan.com/v1/timingsByCity?city=${city}&country=${country}&method=2`;


    try {
        const response = await fetch(apiurl);

        if (!response.ok) {
       
            throw new Error(`API Error: ${response.status} ${response.statusText}`);
        }
        
        const data = await response.json();
        console.log("API Data Received:", data); 
        if (!data || !data.data || !data.data.timings) {
            throw new Error('Could not retrieve prayer times. The API response format might have changed.');
        }

        const timings = data.data.timings;

        
        if (!timings.Fajr || !timings.Maghrib) {
            throw new Error('Could not find Sehri or Iftar times for this location.');
        }

        const [sehrih, sehrim] = timings.Imsak.split(':');
        const [iftarh, iftarm] = timings.Maghrib.split(':');

        sehrihour = parseInt(sehrih);
        sehriminute = parseInt(sehrim);
        iftarhour = parseInt(iftarh);
        iftarminute = parseInt(iftarm);

        sehritime.textContent = timings.Imsak;
        iftartime.textContent = timings.Maghrib;

        loaction.textContent = `${data.data.city || city}, ${data.data.country || country}`;

        showcontent();
        startcount();

    }
     catch (error) {
        console.error("Full Error Details:", error);
        alert(`there have a problem ${error.message}. Please check your city and country name, and try again.`);
    }
}

function showcontent() {
    search.classList.add('hidden');
    main.classList.add('visible');
}

function showsearch() {
    main.classList.remove('visible');
    search.classList.remove('hidden');

    if (countinterval) {
        clearInterval(countinterval);
    }
}

function startcount() {
    if (countinterval) {
        clearInterval(countinterval);
    }

    countinterval = setInterval(updatecount, 1000);

  
    updatecount();
}

function updatecount() {
    const now = new Date();

    const nextsehri = new Date();
    nextsehri.setHours(sehrihour, sehriminute, 0, 0);

    if (now >= nextsehri) {
        nextsehri.setDate(nextsehri.getDate() + 1);
    }
    const stimediff = nextsehri - now;
    updatetime(stimediff, shours, sminutes, sseconds);


    const nextiftar = new Date();
    nextiftar.setHours(iftarhour, iftarminute, 0, 0);

    if (now >= nextiftar) {
        nextiftar.setDate(nextiftar.getDate() + 1);
    }
    const itimediff = nextiftar - now;
    updatetime(itimediff, ihours, iminutes, iseconds);


    if (itimediff < 1000 && itimediff > 0) {
        document.querySelector('.title').textContent = "It's Iftar Time! Enjoy your meal!";
        audio.play();
        clearInterval(countinterval);
    }
    if (stimediff < 1000 && stimediff > 0) {
        document.querySelector('.title').textContent = "It's Sehri Time! Have a blessed meal!";
        audio.play();
        clearInterval(countinterval);
    }
}

function updatetime(diff, hourE, minuteE, secondE) {
    if (diff < 0) {
        hourE.textContent = '00';
        minuteE.textContent = '00';
        secondE.textContent = '00';
        return;
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    hourE.textContent = hours.toString().padStart(2, '0');
    minuteE.textContent = minutes.toString().padStart(2, '0');
    secondE.textContent = seconds.toString().padStart(2, '0');
}