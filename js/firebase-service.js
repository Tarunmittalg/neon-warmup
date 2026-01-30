'use strict';

/**
 * Firebase Service Module
 * Handles Firebase Authentication and Firestore operations
 */
class FirebaseService {
    constructor() {
        this.initialized = false;
        this.auth = null;
        this.db = null;
        this.currentUser = null;
        this.init();
    }

    /**
     * Initialize Firebase services
     */
    init() {
        try {
            if (!firebase.apps.length) {
                firebase.initializeApp(CONFIG.FIREBASE_CONFIG);
            }
            this.auth = firebase.auth();
            this.db = firebase.firestore();
            this.initialized = true;

            this.auth.onAuthStateChanged(user => {
                this.currentUser = user;
                this.handleAuthStateChange(user);
            });

            logger.info('Firebase initialized');
        } catch (error) {
            logger.error('Firebase initialization failed', { error: error.message });
        }
    }

    /**
     * Handle authentication state changes
     * @param {Object} user - Firebase user object
     */
    handleAuthStateChange(user) {
        if (user) {
            document.getElementById('authSection').style.display = 'none';
            document.getElementById('profileSection').style.display = 'block';
            document.getElementById('profileImg').src = user.photoURL || 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><circle cx="50" cy="50" r="40" fill="%2300ffff"/></svg>';
            document.getElementById('profileName').textContent = user.displayName || 'Player';
            document.getElementById('profileEmail').textContent = user.email || '';
            analytics.trackEvent('user_signin', { method: 'google' });
            this.loadPersonalBest();
        } else {
            document.getElementById('authSection').style.display = 'block';
            document.getElementById('profileSection').style.display = 'none';
        }
    }

    /**
     * Sign in with Google
     */
    async signIn() {
        try {
            const provider = new firebase.auth.GoogleAuthProvider();
            await this.auth.signInWithPopup(provider);
            logger.info('User signed in');
        } catch (error) {
            logger.error('Sign in failed', { error: error.message });
            alert('Sign in failed. Please check Firebase configuration.');
        }
    }

    /**
     * Sign out current user
     */
    async signOut() {
        try {
            await this.auth.signOut();
            analytics.trackEvent('user_signout');
            logger.info('User signed out');
        } catch (error) {
            logger.error('Sign out failed', { error: error.message });
        }
    }

    /**
     * Save score to Firestore
     * @param {number} score - Player's score
     */
    async saveScore(score) {
        if (!this.initialized || !this.currentUser) return;

        try {
            await this.db.collection('leaderboard').add({
                userId: this.currentUser.uid,
                displayName: this.currentUser.displayName || 'Anonymous',
                photoURL: this.currentUser.photoURL || '',
                score: score,
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            });
            logger.info('Score saved', { score });
        } catch (error) {
            logger.error('Score save failed', { error: error.message });
        }
    }

    /**
     * Load top 10 scores from leaderboard
     * @returns {Array} Array of score objects
     */
    async loadLeaderboard() {
        if (!this.initialized) return [];

        try {
            const snapshot = await this.db.collection('leaderboard')
                .orderBy('score', 'desc')
                .limit(10)
                .get();

            return snapshot.docs.map(doc => doc.data());
        } catch (error) {
            logger.error('Leaderboard load failed', { error: error.message });
            return [];
        }
    }

    /**
     * Load personal best score for current user
     */
    async loadPersonalBest() {
        if (!this.initialized || !this.currentUser) return;

        try {
            const snapshot = await this.db.collection('leaderboard')
                .where('userId', '==', this.currentUser.uid)
                .orderBy('score', 'desc')
                .limit(1)
                .get();

            if (!snapshot.empty) {
                const best = snapshot.docs[0].data().score;
                document.getElementById('personalBest').textContent = best;
            }
        } catch (error) {
            logger.error('Personal best load failed', { error: error.message });
        }
    }
}

const firebaseService = new FirebaseService();
