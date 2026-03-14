// Firebase Database Operations with localStorage fallback

(function() {
  window.DB = {
    // Check if Firebase is available
    isOnline() {
      return typeof firebase !== 'undefined' && db;
    },

    // MEMBERS
    async getMembers() {
      if (!this.isOnline()) {
        return JSON.parse(localStorage.getItem('infotess_member_users') || '[]');
      }
      const snapshot = await db.collection('members').get();
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },

    async addMember(data) {
      if (!this.isOnline()) {
        const members = JSON.parse(localStorage.getItem('infotess_member_users') || '[]');
        members.push(data);
        localStorage.setItem('infotess_member_users', JSON.stringify(members));
        return data;
      }
      const docRef = await db.collection('members').add({
        ...data,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      return { id: docRef.id, ...data };
    },

    async getMemberByEmail(email) {
      if (!this.isOnline()) {
        const members = JSON.parse(localStorage.getItem('infotess_member_users') || '[]');
        return members.find(m => m.email.toLowerCase() === email.toLowerCase());
      }
      const snapshot = await db.collection('members').where('email', '==', email.toLowerCase()).limit(1).get();
      if (snapshot.empty) return null;
      const doc = snapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    },

    async deleteMember(email) {
      if (!this.isOnline()) {
        const members = JSON.parse(localStorage.getItem('infotess_member_users') || '[]');
        const filtered = members.filter(m => m.email !== email);
        localStorage.setItem('infotess_member_users', JSON.stringify(filtered));
        return;
      }
      const snapshot = await db.collection('members').where('email', '==', email).get();
      const batch = db.batch();
      snapshot.docs.forEach(doc => batch.delete(doc.ref));
      await batch.commit();
    },

    // ADMINS
    async getAdmins() {
      if (!this.isOnline()) {
        return JSON.parse(localStorage.getItem('infotess_admin_users') || '[]');
      }
      const snapshot = await db.collection('admins').get();
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },

    async addAdmin(data) {
      if (!this.isOnline()) {
        const admins = JSON.parse(localStorage.getItem('infotess_admin_users') || '[]');
        admins.push(data);
        localStorage.setItem('infotess_admin_users', JSON.stringify(admins));
        return data;
      }
      const docRef = await db.collection('admins').add({
        ...data,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      return { id: docRef.id, ...data };
    },

    async getAdminByEmail(email) {
      if (!this.isOnline()) {
        const admins = JSON.parse(localStorage.getItem('infotess_admin_users') || '[]');
        return admins.find(a => a.email.toLowerCase() === email.toLowerCase());
      }
      const snapshot = await db.collection('admins').where('email', '==', email.toLowerCase()).limit(1).get();
      if (snapshot.empty) return null;
      const doc = snapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    },

    async deleteAdmin(email) {
      if (!this.isOnline()) {
        const admins = JSON.parse(localStorage.getItem('infotess_admin_users') || '[]');
        const filtered = admins.filter(a => a.email !== email);
        localStorage.setItem('infotess_admin_users', JSON.stringify(filtered));
        return;
      }
      const snapshot = await db.collection('admins').where('email', '==', email).get();
      const batch = db.batch();
      snapshot.docs.forEach(doc => batch.delete(doc.ref));
      await batch.commit();
    },

    // PAYMENTS
    async getPayments() {
      if (!this.isOnline()) {
        return JSON.parse(localStorage.getItem('infotess_payments') || '[]');
      }
      const snapshot = await db.collection('payments').orderBy('date', 'desc').get();
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },

    async addPayment(data) {
      if (!this.isOnline()) {
        const payments = JSON.parse(localStorage.getItem('infotess_payments') || '[]');
        payments.unshift(data);
        localStorage.setItem('infotess_payments', JSON.stringify(payments.slice(0, 200)));
        return data;
      }
      const docRef = await db.collection('payments').add({
        ...data,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      return { id: docRef.id, ...data };
    },

    // EVENTS
    async getEvents() {
      if (!this.isOnline()) {
        return JSON.parse(localStorage.getItem('infotess_public_events') || '[]');
      }
      const snapshot = await db.collection('events').orderBy('eventDate', 'desc').get();
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },

    async addEvent(data) {
      if (!this.isOnline()) {
        const events = JSON.parse(localStorage.getItem('infotess_public_events') || '[]');
        events.unshift(data);
        localStorage.setItem('infotess_public_events', JSON.stringify(events.slice(0, 100)));
        return data;
      }
      const docRef = await db.collection('events').add({
        ...data,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      return { id: docRef.id, ...data };
    },

    // GALLERY
    async getGallery() {
      if (!this.isOnline()) {
        return JSON.parse(localStorage.getItem('infotess_public_gallery') || '[]');
      }
      const snapshot = await db.collection('gallery').orderBy('createdAt', 'desc').get();
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    },

    async addGalleryItem(data) {
      if (!this.isOnline()) {
        const gallery = JSON.parse(localStorage.getItem('infotess_public_gallery') || '[]');
        gallery.unshift(data);
        localStorage.setItem('infotess_public_gallery', JSON.stringify(gallery.slice(0, 120)));
        return data;
      }
      const docRef = await db.collection('gallery').add({
        ...data,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
      });
      return { id: docRef.id, ...data };
    },

    // NOTICES
    async getNotice() {
      if (!this.isOnline()) {
        return localStorage.getItem('infotess_notice') || '';
      }
      const doc = await db.collection('settings').doc('notice').get();
      return doc.exists ? doc.data().message : '';
    },

    async setNotice(message) {
      if (!this.isOnline()) {
        localStorage.setItem('infotess_notice', message);
        return;
      }
      await db.collection('settings').doc('notice').set({
        message,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      });
    },

    // SESSION
    getSession(role) {
      return JSON.parse(localStorage.getItem(`infotess_session_${role}`) || 'null');
    },

    setSession(role, data) {
      localStorage.setItem(`infotess_session_${role}`, JSON.stringify(data));
    },

    clearSession(role) {
      localStorage.removeItem(`infotess_session_${role}`);
    }
  };
})();
