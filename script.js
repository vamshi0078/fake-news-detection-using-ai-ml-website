const UNRELIABLE_DOMAINS = [
    'infowars.com', 'naturalnews.com', 'worldnewsdailyreport.com', 
    'dailybuzzlive.com', 'newslo.com', 'freedomweekly.com', '.biz', 'thepatrioticthunder.co'
];

const TRUSTED_DOMAINS = [
    'reuters.com', 'apnews.com', 'bbc.co.uk', 'bbc.com', 
    'nytimes.com', 'bloomberg.com', 'npr.org', 'wsj.com'
];

const CLICKBAIT_TRIGGERS = [
    'you won\'t believe', 'shocking secret', 'what happened next', 
    'will blow your mind', 'scientists hate this', 'completely transformed',
    'miracle cure', 'absolute proof', 'hidden truth exposed'
];

const HYPERBOLE_WORDS = [
    'shocking', 'unbelievable', 'outrageous', 'disastrous', 'miraculous',
    'scandalous', 'furious', 'terrifying', 'collapse', 'breaking', 'urgent'
];

function updateWordCount() {
    const text = document.getElementById('newsText').value;
    document.getElementById('charCount').innerText = `${text.length} character${text.length !== 1 ? 's' : ''}`;
}

function analyzeArticle() {
    const text = document.getElementById('newsText').value.trim();
    const source = document.getElementById('newsSource').value.trim().toLowerCase();

    if (text.length < 50) {
        alert('Please provide at least 50 characters of text to run the analysis.');
        return;
    }

    let baseScore = 75; 
    let clickbaitHits = 0;
    let hyperboleHits = 0;
    const lowerText = text.toLowerCase();

    CLICKBAIT_TRIGGERS.forEach(phrase => {
        if (lowerText.includes(phrase)) {
            clickbaitHits += 25;
            baseScore -= 15;
        }
    });

    const words = lowerText.split(/\s+/);
    words.forEach(word => {
        const cleanWord = word.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g,"");
        if (HYPERBOLE_WORDS.includes(cleanWord)) {
            hyperboleHits++;
        }
    });

    const hyperboleDensity = (hyperboleHits / words.length) * 100;
    const hyperboleScoreImpact = Math.min(hyperboleDensity * 15, 35);
    baseScore -= hyperboleScoreImpact;

    const upperCount = (text.match(/[A-Z]/g) || []).length;
    const lowerCount = (text.match(/[a-z]/g) || []).length;
    const capsRatio = upperCount / (upperCount + lowerCount || 1);
    if (capsRatio > 0.16) { 
        baseScore -= 15;
    }

    let sourceFeedback = "Unlisted / Neutral";
    if (source) {
        let isUnreliable = UNRELIABLE_DOMAINS.some(domain => source.includes(domain));
        let isTrusted = TRUSTED_DOMAINS.some(domain => source.includes(domain));

        if (isUnreliable) {
            baseScore -= 35;
            sourceFeedback = "Flagged Untrusted";
        } else if (isTrusted) {
            baseScore += 20;
            sourceFeedback = "High Authenticity";
        }
    }

    let finalScore = Math.max(0, Math.min(100, Math.round(baseScore)));
    
    let displayClickbait = Math.min(100, clickbaitHits);
    let displaySensationalism = Math.min(100, Math.round(hyperboleDensity * 10));

    const resultsCard = document.getElementById('resultsCard');
    const meterFill = document.getElementById('meterFill');
    const scoreText = document.getElementById('scoreText');
    const verdictBadge = document.getElementById('verdictBadge');

    resultsCard.style.display = 'block';

    let verdictText = "";
    let themeColor = "";

    if (finalScore >= 70) {
        themeColor = 'var(--safe)';
        verdictText = 'High Credibility';
    } else if (finalScore >= 40) {
        themeColor = 'var(--warning)';
        verdictText = 'Mixed / Questionable';
    } else {
        themeColor = 'var(--danger)';
        verdictText = 'Low Credibility / High Risk';
    }

    meterFill.style.width = '0%';
    meterFill.style.color = "transparent";
    
    setTimeout(() => {
        meterFill.style.width = finalScore + '%';
        meterFill.style.backgroundColor = themeColor;
        meterFill.style.boxShadow = `inset 0 2px 4px rgba(255,255,255,0.2), 0 0 15px ${themeColor}`;
        scoreText.innerText = finalScore + '%';
        setTimeout(() => { meterFill.style.color = "white"; }, 500);
    }, 100);

    verdictBadge.style.backgroundColor = themeColor;
    verdictBadge.innerText = verdictText;

    document.getElementById('clickbaitMetric').innerText = displayClickbait + '%';
    document.getElementById('sensationalMetric').innerText = displaySensationalism + '%';
    document.getElementById('sourceMetric').innerText = sourceFeedback;
    
    setTimeout(() => {
        resultsCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 150);
}