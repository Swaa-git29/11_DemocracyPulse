
(function() {
    const CONFIG = {
        url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3",
        title: "Voice of Millions",
        accentColor: "#2980b9"
    };

    
    const audio = new Audio(CONFIG.url);
    audio.loop = true;
    audio.volume = 0.5;
    audio.crossOrigin = "anonymous"; 

    
    const controls = document.createElement('div');
    controls.id = 'weboreel-audio-controls';
    controls.innerHTML = \
        <style>
            #weboreel-audio-controls {
                position: fixed;
                bottom: 20px;
                right: 20px;
                z-index: 9999;
                display: flex;
                align-items: center;
                gap: 10px;
                background: rgba(15, 15, 15, 0.8);
                backdrop-filter: blur(10px);
                padding: 8px 15px;
                border-radius: 50px;
                border: 1px solid rgba(255, 255, 255, 0.1);
                color: white;
                font-family: 'Inter', system-ui, sans-serif;
                box-shadow: 0 10px 30px rgba(0,0,0,0.5);
                transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                user-select: none;
                cursor: pointer;
            }
            #weboreel-audio-controls:hover {
                transform: scale(1.05) translateY(-5px);
                background: rgba(30, 30, 30, 0.9);
                border-color: \;
            }
            .audio-icon {
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .visualizer {
                display: flex;
                align-items: flex-end;
                gap: 2px;
                height: 15px;
            }
            .vis-bar {
                width: 3px;
                background: \;
                border-radius: 3px;
                height: 3px;
                transition: height 0.1s ease;
            }
            #weboreel-audio-controls.playing .vis-bar {
                animation: sound-wave 1s ease-in-out infinite alternate;
            }
            #weboreel-audio-controls.playing .vis-bar:nth-child(1) { animation-delay: 0.1s; }
            #weboreel-audio-controls.playing .vis-bar:nth-child(2) { animation-delay: 0.3s; }
            #weboreel-audio-controls.playing .vis-bar:nth-child(3) { animation-delay: 0.2s; }
            #weboreel-audio-controls.playing .vis-bar:nth-child(4) { animation-delay: 0.4s; }

            @keyframes sound-wave {
                0% { height: 3px; }
                100% { height: 15px; }
            }
            .track-info {
                max-width: 0;
                overflow: hidden;
                white-space: nowrap;
                transition: max-width 0.5s ease;
                font-size: 12px;
                font-weight: 500;
                letter-spacing: 0.5px;
            }
            #weboreel-audio-controls:hover .track-info {
                max-width: 200px;
                margin-right: 5px;
            }
            .status-text {
                font-size: 10px;
                opacity: 0.6;
                text-transform: uppercase;
                margin-bottom: 2px;
            }
        </style>
        <div class="visualizer">
            <div class="vis-bar"></div>
            <div class="vis-bar"></div>
            <div class="vis-bar"></div>
            <div class="vis-bar"></div>
        </div>
        <div class="track-info">
            <div class="status-text">Now Playing</div>
            <div>\</div>
        </div>
        <div class="audio-icon">
            <svg id="speaker-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>
            </svg>
        </div>
    \;

    document.body.appendChild(controls);

    let isPlaying = false;

    const toggleAudio = () => {
        if (isPlaying) {
            audio.pause();
            controls.classList.remove('playing');
            document.getElementById('speaker-icon').innerHTML = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line>';
        } else {
            audio.play().catch(e => console.log("Autoplay blocked, waiting for interaction"));
            controls.classList.add('playing');
            document.getElementById('speaker-icon').innerHTML = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>';
        }
        isPlaying = !isPlaying;
    };

    controls.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleAudio();
    });

    
    const firstInteraction = () => {
        if (!isPlaying) {
            audio.play().then(() => {
                isPlaying = true;
                controls.classList.add('playing');
                document.getElementById('speaker-icon').innerHTML = '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path>';
            }).catch(() => {});
        }
        document.removeEventListener('click', firstInteraction);
    };

    document.addEventListener('click', firstInteraction);

})();
