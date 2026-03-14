(function () {
  const menuBtn = document.querySelector('[data-menu-btn]');
  const nav = document.querySelector('[data-main-nav]');

  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      nav.classList.toggle('open');
    });
  }

  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length) {
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    reveals.forEach(function (el) {
      io.observe(el);
    });
  }

  
  function initMainCarousel() {
    const slides = document.querySelectorAll('.aam-slide');
    if (!slides.length) {
      return;
    }

    let index = 0;
    setInterval(function () {
      slides[index].classList.remove('active');
      index = (index + 1) % slides.length;
      slides[index].classList.add('active');
    }, 5000);
  }
  function hasRoleSession(role) {
    const session = JSON.parse(localStorage.getItem(`infotess_session_${role}`) || 'null');
    return !!(session && session.role === role);
  }

  function getMembers() {
    if (window.DB && DB.isOnline()) {
      return DB.getMembers();
    }
    return Promise.resolve(JSON.parse(localStorage.getItem('infotess_member_users') || '[]'));
  }

  function setMembers(members) {
    localStorage.setItem('infotess_member_users', JSON.stringify(members));
  }

  function getAdmins() {
    if (window.DB && DB.isOnline()) {
      return DB.getAdmins();
    }
    return Promise.resolve(JSON.parse(localStorage.getItem('infotess_admin_users') || '[]'));
  }

  function setAdmins(admins) {
    localStorage.setItem('infotess_admin_users', JSON.stringify(admins));
  }

  function getPayments() {
    if (window.DB && DB.isOnline()) {
      return DB.getPayments();
    }
    return Promise.resolve(JSON.parse(localStorage.getItem('infotess_payments') || '[]'));
  }

  function setPayments(payments) {
    localStorage.setItem('infotess_payments', JSON.stringify(payments));
  }

  function initAdminConsoleGate(startAuth) {
    const role = document.body.getAttribute('data-role');
    const gateSection = document.querySelector('[data-admin-gate]');

    if (role !== 'admin' || !gateSection) {
      return false;
    }

    const gateForm = document.querySelector('[data-admin-gate-form]');
    const gateMsg = document.querySelector('[data-admin-gate-msg]');
    const authSection = document.querySelector('[data-auth-section]');
    const appSection = document.querySelector('[data-app-section]');

    if (!gateForm || !gateMsg || !authSection || !appSection) {
      return false;
    }

    gateSection.hidden = false;
    authSection.hidden = true;
    appSection.hidden = true;

    gateForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const data = new FormData(gateForm);
      const password = (data.get('gate_password') || '').toString();

      if (password !== '0000') {
        gateMsg.textContent = 'Incorrect admin console password.';
        return;
      }

      gateMsg.textContent = '';
      gateForm.reset();
      gateSection.hidden = true;
      authSection.hidden = false;
      startAuth();
    });

    return true;
  }

  const EVENTS_KEY = 'infotess_public_events';
  const GALLERY_KEY = 'infotess_public_gallery';

  function getPublicEvents() {
    if (window.DB && DB.isOnline()) {
      return DB.getEvents();
    }
    return Promise.resolve(JSON.parse(localStorage.getItem(EVENTS_KEY) || '[]'));
  }

  function setPublicEvents(events) {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
  }

  function getGalleryPosts() {
    if (window.DB && DB.isOnline()) {
      return DB.getGallery();
    }
    return Promise.resolve(JSON.parse(localStorage.getItem(GALLERY_KEY) || '[]'));
  }

  function setGalleryPosts(posts) {
    localStorage.setItem(GALLERY_KEY, JSON.stringify(posts));
  }

  function readFileAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
      const reader = new FileReader();
      reader.onload = function () {
        resolve(reader.result);
      };
      reader.onerror = function () {
        reject(new Error('Unable to read file.'));
      };
      reader.readAsDataURL(file);
    });
  }

  function escapeHtml(value) {
    return (value || '')
      .toString()
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeMediaUrl(url) {
    const value = (url || '').toString().trim();
    if (!value) {
      return '';
    }
    if (/^(https?:|data:image\/|data:video\/)/i.test(value)) {
      return value;
    }
    return '';
  }

  async function renderPublicEvents() {
    const eventsList = document.querySelector('[data-events-list]');
    if (!eventsList) {
      return;
    }

    const events = await getPublicEvents();
    if (!events.length) {
      eventsList.innerHTML =
        '<article class="event-card"><h3>No events posted yet</h3><p>Admin posts with image/video will appear here.</p></article>';
      return;
    }

    eventsList.innerHTML = events
      .map(function (eventItem) {
        const title = escapeHtml(eventItem.title || 'Untitled Event');
        const description = escapeHtml(eventItem.description || '');
        const image = safeMediaUrl(eventItem.image);
        const video = safeMediaUrl(eventItem.video);

        const parsedDate = eventItem.eventDate ? new Date(eventItem.eventDate) : null;
        const eventDateText =
          parsedDate && !Number.isNaN(parsedDate.getTime())
            ? parsedDate.toLocaleDateString()
            : escapeHtml(eventItem.eventDate || '');

        const mediaImage = image ? `<img class="event-image" src="${image}" alt="${title}" />` : '';
        const mediaVideo = video ? `<video class="event-video" controls src="${video}"></video>` : '';

        return `
          <article class="event-card">
            <h3>${title}</h3>
            <p class="event-date">${eventDateText}</p>
            <p>${description}</p>
            ${mediaImage}
            ${mediaVideo}
          </article>
        `;
      })
      .join('');
  }

  async function renderGallery() {
    const galleryList = document.querySelector('[data-gallery-list]');
    if (!galleryList) {
      return;
    }

    const posts = await getGalleryPosts();
    if (!posts.length) {
      galleryList.innerHTML = '<article class="gallery-card"><p>No gallery media posted yet.</p></article>';
      return;
    }

    galleryList.innerHTML = posts
      .map(function (item) {
        const caption = escapeHtml(item.caption || 'Gallery media');
        const image = safeMediaUrl(item.image);
        const video = safeMediaUrl(item.video);
        const mediaImage = image ? `<img class="gallery-image" src="${image}" alt="${caption}" />` : '';
        const mediaVideo = video ? `<video class="gallery-video" controls src="${video}"></video>` : '';

        return `
          <article class="gallery-card">
            ${mediaImage}
            ${mediaVideo}
            <p class="gallery-caption">${caption}</p>
          </article>
        `;
      })
      .join('');
  }

    async function renderMainHighlights() {
    const mainMembers = document.querySelector('[data-main-members]');
    const mainPaid = document.querySelector('[data-main-paid]');
    const mainRate = document.querySelector('[data-main-rate]');

    if (!mainMembers && !mainPaid && !mainRate) {
      return;
    }

    const members = await getMembers();
    const payments = await getPayments();
    const paidEmails = new Set(
      payments
        .map(function (p) {
          return (p.email || '').toString().trim().toLowerCase();
        })
        .filter(Boolean)
    );

    const totalMembers = members.length;
    const paidCount = members.reduce(function (count, member) {
      const email = (member.email || '').toString().toLowerCase();
      return count + (paidEmails.has(email) ? 1 : 0);
    }, 0);
    const rate = totalMembers ? ((paidCount / totalMembers) * 100).toFixed(1) : '0.0';

    if (mainMembers) {
      mainMembers.textContent = String(totalMembers);
    }
    if (mainPaid) {
      mainPaid.textContent = String(paidCount);
    }
    if (mainRate) {
      mainRate.textContent = rate + '%';
    }
  }
  const contactForm = document.querySelector('[data-contact-form]');
  const contactMsg = document.querySelector('[data-contact-msg]');

  if (contactForm && contactMsg) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      contactMsg.textContent = 'Message sent successfully. We will get back to you soon.';
      contactForm.reset();
    });
  }

  function initAuth() {
    const role = document.body.getAttribute('data-role');
    if (!role) {
      return;
    }

    const authSection = document.querySelector('[data-auth-section]');
    const appSection = document.querySelector('[data-app-section]');
    const loginForm = document.querySelector('[data-login-form]');
    const registerForm = document.querySelector('[data-register-form]');
    const authMsg = document.querySelector('[data-auth-msg]');
    const viewButtons = document.querySelectorAll('[data-auth-view-btn]');
    const logoutButtons = document.querySelectorAll('[data-logout-btn]');
    const nameSlots = document.querySelectorAll('[data-user-name]');

    if (!authSection || !appSection || !loginForm || !registerForm || !authMsg) {
      return;
    }

    const usersKey = `infotess_${role}_users`;
    const sessionKey = `infotess_session_${role}`;

    function getUsers() {
      return JSON.parse(localStorage.getItem(usersKey) || '[]');
    }

    function setUsers(users) {
      localStorage.setItem(usersKey, JSON.stringify(users));
    }

    function getSession() {
      return JSON.parse(localStorage.getItem(sessionKey) || 'null');
    }

    function setSession(user) {
      localStorage.setItem(
        sessionKey,
        JSON.stringify({
          role: role,
          email: user.email,
          name: user.name || 'User',
          loginAt: new Date().toISOString()
        })
      );
    }

    function clearSession() {
      localStorage.removeItem(sessionKey);
    }

    function setView(view) {
      const loginWrap = document.querySelector('[data-auth-view="login"]');
      const registerWrap = document.querySelector('[data-auth-view="register"]');
      if (!loginWrap || !registerWrap) {
        return;
      }
      loginWrap.hidden = view !== 'login';
      registerWrap.hidden = view !== 'register';
      authMsg.textContent = '';
      viewButtons.forEach(function (btn) {
        btn.classList.toggle('btn-solid', btn.getAttribute('data-view') === view);
        btn.classList.toggle('btn-soft', btn.getAttribute('data-view') !== view);
      });
    }

    function showApp(session) {
      authSection.hidden = true;
      appSection.hidden = false;
      nameSlots.forEach(function (slot) {
        slot.textContent = session && session.name ? session.name : 'User';
      });
      logoutButtons.forEach(function (btn) {
        btn.hidden = false;
      });
    }

    function showAuth() {
      authSection.hidden = false;
      appSection.hidden = true;
      logoutButtons.forEach(function (btn) {
        btn.hidden = true;
      });
      setView('login');
    }

    viewButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        setView(btn.getAttribute('data-view') || 'login');
      });
    });

    registerForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const data = new FormData(registerForm);
      const name = (data.get('name') || '').toString().trim();
      const studentId = (data.get('student_id') || '').toString().trim();
      const email = (data.get('email') || '').toString().trim().toLowerCase();
      const password = (data.get('password') || '').toString();
      const confirmPassword = (data.get('confirm_password') || '').toString();

      if (role === 'member' && !studentId) {
        authMsg.textContent = 'Student ID is required for member registration.';
        return;
      }

      if (role === 'member' && !/^\d+$/.test(studentId)) {
        authMsg.textContent = 'Student ID must contain only numbers.';
        return;
      }

      if (password !== confirmPassword) {
        authMsg.textContent = 'Passwords do not match.';
        return;
      }

      const users = await getUsers();
      const exists = users.some(function (u) {
        return u.email === email;
      });
      if (exists) {
        authMsg.textContent = 'Account already exists. Please log in.';
        return;
      }

      if (role === 'member') {
        const normalizedName = name.toLowerCase();
        const studentIdExists = users.some(function (u) {
          return (u.studentId || '').toString().trim() === studentId;
        });
        if (studentIdExists) {
          authMsg.textContent = 'Student ID already exists. Use a different Student ID.';
          return;
        }

        const nameExists = users.some(function (u) {
          return (u.name || '').toString().trim().toLowerCase() === normalizedName;
        });
        if (nameExists) {
          authMsg.textContent = 'Student name already exists. Use your official unique name.';
          return;
        }
      }

      const newUser = {
        name: name || 'User',
        studentId: studentId || '',
        email: email,
        password: password
      };

      // Add to Firebase or localStorage
      if (window.DB && DB.isOnline()) {
        try {
          if (role === 'member') {
            await DB.addMember(newUser);
          } else {
            await DB.addAdmin(newUser);
          }
        } catch (error) {
          authMsg.textContent = 'Registration failed. Please try again.';
          console.error('Registration error:', error);
          return;
        }
      } else {
        users.push(newUser);
        setUsers(users);
      }

      authMsg.textContent = 'Registration successful. Please log in.';
      registerForm.reset();
      setView('login');
      await renderMainHighlights();
      await renderAdminDashboard();
    });

    loginForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      const data = new FormData(loginForm);
      const email = (data.get('email') || '').toString().trim().toLowerCase();
      const password = (data.get('password') || '').toString();

      const users = await getUsers();
      const user = users.find(function (u) {
        return u.email === email && u.password === password;
      });

      if (!user) {
        authMsg.textContent = 'Invalid credentials. Check email and password.';
        return;
      }

      authMsg.textContent = '';
      setSession(user);
      loginForm.reset();
      showApp(getSession());
      await renderMemberSummary();
      await renderMemberPaymentHistory();
      await renderAdminDashboard();
    });

    logoutButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        clearSession();
        showAuth();
      });
    });

    const session = getSession();
    if (session && session.role === role) {
      showApp(session);
    } else {
      showAuth();
    }
  }

  const paymentForm = document.querySelector('[data-payment-form]');
  const paymentMsg = document.querySelector('[data-payment-msg]');
  const paymentHistoryBody = document.querySelector('[data-payment-history-body]');
  const memberTotalPaid = document.querySelector('[data-member-total-paid]');
  const memberPaymentStatus = document.querySelector('[data-member-payment-status]');
  const memberLastPaymentNote = document.querySelector('[data-member-last-payment-note]');
  const memberLastReceipt = document.querySelector('[data-member-last-receipt]');
  const memberLastReceiptDate = document.querySelector('[data-member-last-receipt-date]');

  function getCurrentMemberEmail() {
    const memberSession = JSON.parse(localStorage.getItem('infotess_session_member') || 'null');
    return memberSession && memberSession.email ? memberSession.email.toString().toLowerCase() : '';
  }

  async function renderMemberSummary() {
    if (!memberTotalPaid && !memberLastReceipt) {
      return;
    }

    const email = getCurrentMemberEmail();
    const allPayments = await getPayments();
    const payments = allPayments.filter(function (p) {
      return (p.email || '').toString().toLowerCase() === email;
    });

    const total = payments.reduce(function (sum, p) {
      return sum + Number(p.amount || 0);
    }, 0);

    const latest = payments.length ? payments[0] : null;

    if (memberTotalPaid) {
      memberTotalPaid.textContent = 'GHS ' + total.toFixed(2);
    }

    if (memberPaymentStatus) {
      memberPaymentStatus.textContent = payments.length ? 'Paid' : 'Awaiting Payment';
      memberPaymentStatus.className = payments.length
        ? 'badge badge-ok'
        : 'badge badge-pending';
    }

    if (memberLastPaymentNote) {
      memberLastPaymentNote.textContent = payments.length
        ? 'Most recent payment is recorded successfully.'
        : 'No payment recorded yet.';
    }

    if (memberLastReceipt) {
      memberLastReceipt.textContent = latest
        ? 'GHS ' + Number(latest.amount || 0).toFixed(2)
        : 'GHS 0.00';
    }

    if (memberLastReceiptDate) {
      memberLastReceiptDate.textContent = latest && latest.date
        ? 'Paid on ' + new Date(latest.date).toLocaleDateString()
        : 'No receipt available yet.';
    }
  }

  async function renderMemberPaymentHistory() {
    if (!paymentHistoryBody) {
      return;
    }

    const email = getCurrentMemberEmail();
    const allPayments = await getPayments();
    const payments = allPayments.filter(function (item) {
      return (item.email || '').toString().toLowerCase() === email;
    });

    if (!payments.length) {
      paymentHistoryBody.innerHTML =
        '<tr><td colspan="4">No payment recorded yet. Awaiting new payment.</td></tr>';
      return;
    }

    paymentHistoryBody.innerHTML = payments
      .map(function (item) {
        const amount = Number(item.amount || 0);
        const dateText = item.date ? new Date(item.date).toLocaleDateString() : '-';
        const period = item.period || 'N/A';
        const status = item.status || 'Paid';

        return '<tr>' +
          '<td>' + dateText + '</td>' +
          '<td>' + escapeHtml(period) + '</td>' +
          '<td>GHS ' + amount.toFixed(2) + '</td>' +
          '<td><span class="badge badge-ok">' + escapeHtml(status) + '</span></td>' +
        '</tr>';
      })
      .join('');
  }

    const adminMembersBody = document.querySelector('[data-admin-members-body]');
  const adminAdminsBody = document.querySelector('[data-admin-admins-body]');
  const adminManageMsg = document.querySelector('[data-admin-manage-msg]');
  const adminCountSlot = document.querySelector('[data-admin-count]');
  const adminStatMembers = document.querySelector('[data-admin-stat-members]');
  const adminStatCollection = document.querySelector('[data-admin-stat-collection]');
  const adminStatOutstanding = document.querySelector('[data-admin-stat-outstanding]');

  function getCurrentAdminSession() {
    return JSON.parse(localStorage.getItem('infotess_session_admin') || 'null');
  }

  async function renderAdminDashboard() {
    if (!adminMembersBody) {
      return;
    }

    const members = await getMembers();
    const payments = await getPayments();
    const paidEmails = new Set(
      payments
        .map(function (p) {
          return (p.email || '').toString().trim().toLowerCase();
        })
        .filter(Boolean)
    );

    if (!members.length) {
      adminMembersBody.innerHTML =
        '<tr><td colspan="6">No member registration yet. Waiting for new records.</td></tr>';
    } else {
      adminMembersBody.innerHTML = members
        .map(function (member) {
          const email = (member.email || '').toString().toLowerCase();
          const paid = paidEmails.has(email);
          const statusClass = paid ? 'badge-ok' : 'badge-pending';
          const statusText = paid ? 'Paid' : 'Pending';

          return '<tr>' +
            '<td>' + escapeHtml(member.studentId || '-') + '</td>' +
            '<td>' + escapeHtml(member.name || 'Member') + '</td>' +
            '<td>' + escapeHtml(member.email || '-') + '</td>' +
            '<td>GHS 150.00</td>' +
            '<td><span class="badge ' + statusClass + '">' + statusText + '</span></td>' +
            '<td><button class="btn btn-outline btn-sm" type="button" data-delete-member="' + escapeHtml(member.email || '') + '">Delete</button></td>' +
          '</tr>';
        })
        .join('');
    }

    if (adminAdminsBody) {
      const admins = await getAdmins();
      const currentAdmin = getCurrentAdminSession();
      const currentEmail = currentAdmin && currentAdmin.email ? currentAdmin.email.toString().toLowerCase() : '';

      if (adminCountSlot) {
        adminCountSlot.textContent = String(admins.length);
      }

      if (!admins.length) {
        adminAdminsBody.innerHTML = '<tr><td colspan="3">No admin registration yet.</td></tr>';
      } else {
        adminAdminsBody.innerHTML = admins
          .map(function (admin) {
            const email = (admin.email || '').toString().toLowerCase();
            const isCurrent = email === currentEmail;
            const label = isCurrent ? 'Delete (You)' : 'Delete';
            return '<tr>' +
              '<td>' + escapeHtml(admin.name || 'Admin') + '</td>' +
              '<td>' + escapeHtml(admin.email || '-') + '</td>' +
              '<td><button class="btn btn-outline btn-sm" type="button" data-delete-admin="' + escapeHtml(admin.email || '') + '">' + label + '</button></td>' +
            '</tr>';
          })
          .join('');
      }
    }

    const totalMembers = members.length;
    const paidCount = members.reduce(function (count, member) {
      const email = (member.email || '').toString().toLowerCase();
      return count + (paidEmails.has(email) ? 1 : 0);
    }, 0);

    const collectionRate = totalMembers ? ((paidCount / totalMembers) * 100).toFixed(1) : '0.0';
    const outstanding = Math.max((totalMembers - paidCount) * 150, 0);

    if (adminStatMembers) {
      adminStatMembers.textContent = String(totalMembers);
    }
    if (adminStatCollection) {
      adminStatCollection.textContent = collectionRate + '%';
    }
    if (adminStatOutstanding) {
      adminStatOutstanding.textContent = 'GHS ' + outstanding.toFixed(2);
    }
  }

  document.addEventListener('click', async function (e) {
    const memberBtn = e.target.closest('[data-delete-member]');
    const adminBtn = e.target.closest('[data-delete-admin]');
    if (!memberBtn && !adminBtn) {
      return;
    }

    if (!hasRoleSession('admin')) {
      if (adminManageMsg) {
        adminManageMsg.textContent = 'Admin authentication required.';
      }
      return;
    }

    if (memberBtn) {
      const email = (memberBtn.getAttribute('data-delete-member') || '').toString().trim().toLowerCase();
      if (!email) {
        return;
      }

      const confirmed = window.confirm('Delete this member account? This cannot be undone.');
      if (!confirmed) {
        return;
      }

      // Delete from Firebase or localStorage
      if (window.DB && DB.isOnline()) {
        try {
          await DB.deleteMember(email);
        } catch (error) {
          if (adminManageMsg) {
            adminManageMsg.textContent = 'Failed to delete member.';
          }
          console.error('Delete error:', error);
          return;
        }
      } else {
        const members = await getMembers();
        const updatedMembers = members.filter(function (m) {
          return (m.email || '').toString().toLowerCase() !== email;
        });
        setMembers(updatedMembers);

        const updatedPayments = (await getPayments()).filter(function (p) {
          return (p.email || '').toString().toLowerCase() !== email;
        });
        setPayments(updatedPayments);
      }

      const memberSession = JSON.parse(localStorage.getItem('infotess_session_member') || 'null');
      if (memberSession && (memberSession.email || '').toString().toLowerCase() === email) {
        localStorage.removeItem('infotess_session_member');
      }

      if (adminManageMsg) {
        adminManageMsg.textContent = 'Member deleted successfully.';
      }
      await renderAdminDashboard();
      await renderMainHighlights();
      return;
    }

    if (adminBtn) {
      const email = (adminBtn.getAttribute('data-delete-admin') || '').toString().trim().toLowerCase();
      if (!email) {
        return;
      }

      const admins = await getAdmins();
      if (admins.length <= 1) {
        if (adminManageMsg) {
          adminManageMsg.textContent = 'Cannot delete the last admin account.';
        }
        return;
      }

      const confirmed = window.confirm('Delete this admin account? This cannot be undone.');
      if (!confirmed) {
        return;
      }

      // Delete from Firebase or localStorage
      if (window.DB && DB.isOnline()) {
        try {
          await DB.deleteAdmin(email);
        } catch (error) {
          if (adminManageMsg) {
            adminManageMsg.textContent = 'Failed to delete admin.';
          }
          console.error('Delete error:', error);
          return;
        }
      } else {
        const updatedAdmins = admins.filter(function (a) {
          return (a.email || '').toString().toLowerCase() !== email;
        });
        setAdmins(updatedAdmins);
      }

      const currentAdmin = getCurrentAdminSession();
      const deletingSelf = currentAdmin && (currentAdmin.email || '').toString().toLowerCase() === email;

      if (adminManageMsg) {
        adminManageMsg.textContent = deletingSelf
          ? 'Your admin account was deleted. Logging out...'
          : 'Admin deleted successfully.';
      }

      if (deletingSelf) {
        localStorage.removeItem('infotess_session_admin');
        window.location.reload();
        return;
      }

      await renderAdminDashboard();
    }
  });


  if (paymentForm && paymentMsg) {
    paymentForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!hasRoleSession('member')) {
        paymentMsg.textContent = 'Member authentication required.';
        return;
      }

      const amount = paymentForm.querySelector('[name="amount"]').value;
      const period = paymentForm.querySelector('[name="period"]').value;
      const memberSession = JSON.parse(localStorage.getItem('infotess_session_member') || 'null');
      const memberEmail = memberSession && memberSession.email ? memberSession.email : '';

      if (!memberEmail) {
        paymentMsg.textContent = 'Member email missing. Please log in again.';
        return;
      }

      const paymentData = {
        amount: Number(amount),
        period: period,
        date: new Date().toISOString(),
        status: 'Paid',
        reference: 'REF-' + Date.now(),
        email: memberEmail.toLowerCase()
      };

      // Add to Firebase or localStorage
      if (window.DB && DB.isOnline()) {
        try {
          await DB.addPayment(paymentData);
        } catch (error) {
          paymentMsg.textContent = 'Payment recording failed. Please try again.';
          console.error('Payment error:', error);
          return;
        }
      } else {
        const payments = await getPayments();
        payments.unshift(paymentData);
        setPayments(payments.slice(0, 200));
      }

      paymentMsg.textContent = 'Payment recorded successfully!';
      paymentForm.reset();
      await renderMemberSummary();
      await renderMemberPaymentHistory();
      await renderAdminDashboard();
      await renderMainHighlights();
    });
  }

  const adminNoticeForm = document.querySelector('[data-admin-notice-form]');
  const adminNoticeMsg = document.querySelector('[data-admin-notice-msg]');

  if (adminNoticeForm && adminNoticeMsg) {
    adminNoticeForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!hasRoleSession('admin')) {
        adminNoticeMsg.textContent = 'Admin authentication required.';
        return;
      }

      const text = adminNoticeForm.querySelector('[name="notice"]').value;
      
      // Save to Firebase or localStorage
      if (window.DB && DB.isOnline()) {
        try {
          await DB.setNotice(text);
        } catch (error) {
          adminNoticeMsg.textContent = 'Failed to publish notice.';
          console.error('Notice error:', error);
          return;
        }
      } else {
        localStorage.setItem('infotess_notice', text);
      }
      
      adminNoticeMsg.textContent = 'Announcement published to member portal.';
      adminNoticeForm.reset();
    });
  }

  const resetMemberForm = document.querySelector('[data-reset-member-form]');
  const resetMemberMsg = document.querySelector('[data-reset-member-msg]');

  if (resetMemberForm && resetMemberMsg) {
    resetMemberForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!hasRoleSession('admin')) {
        resetMemberMsg.textContent = 'Admin authentication required.';
        return;
      }

      const data = new FormData(resetMemberForm);
      const email = (data.get('email') || '').toString().trim().toLowerCase();
      const newPassword = (data.get('new_password') || '').toString();
      const confirmNewPassword = (data.get('confirm_new_password') || '').toString();

      if (newPassword !== confirmNewPassword) {
        resetMemberMsg.textContent = 'New password and confirmation do not match.';
        return;
      }

      const members = await getMembers();
      const memberIndex = members.findIndex(function (member) {
        return member.email === email;
      });

      if (memberIndex === -1) {
        resetMemberMsg.textContent = 'No member account found with that email.';
        return;
      }

      members[memberIndex].password = newPassword;
      
      // Update in Firebase or localStorage
      if (window.DB && DB.isOnline()) {
        try {
          const member = members[memberIndex];
          await db.collection('members').doc(member.id).update({ password: newPassword });
        } catch (error) {
          resetMemberMsg.textContent = 'Failed to reset password.';
          console.error('Password reset error:', error);
          return;
        }
      } else {
        localStorage.setItem('infotess_member_users', JSON.stringify(members));
      }

      const memberSession = JSON.parse(localStorage.getItem('infotess_session_member') || 'null');
      if (memberSession && memberSession.email === email) {
        localStorage.removeItem('infotess_session_member');
      }

      resetMemberMsg.textContent = 'Member password reset successful.';
      resetMemberForm.reset();
    });
  }

  const adminEventForm = document.querySelector('[data-admin-event-form]');
  const adminEventMsg = document.querySelector('[data-admin-event-msg]');

  if (adminEventForm && adminEventMsg) {
    adminEventForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!hasRoleSession('admin')) {
        adminEventMsg.textContent = 'Admin authentication required.';
        return;
      }

      try {
        const data = new FormData(adminEventForm);
        const title = (data.get('title') || '').toString().trim();
        const eventDate = (data.get('event_date') || '').toString().trim();
        const description = (data.get('description') || '').toString().trim();
        const imageUrl = (data.get('image_url') || '').toString().trim();
        const videoUrl = (data.get('video_url') || '').toString().trim();
        const imageFile = data.get('image_file');
        const videoFile = data.get('video_file');

        if (!title || !eventDate || !description) {
          adminEventMsg.textContent = 'Title, date, and description are required.';
          return;
        }

        const imageFileData = imageFile && imageFile.size ? await readFileAsDataUrl(imageFile) : '';
        const videoFileData = videoFile && videoFile.size ? await readFileAsDataUrl(videoFile) : '';

        const eventData = {
          id: Date.now().toString(),
          title: title,
          eventDate: eventDate,
          description: description,
          image: imageFileData || imageUrl,
          video: videoFileData || videoUrl,
          createdAt: new Date().toISOString()
        };

        // Add to Firebase or localStorage
        if (window.DB && DB.isOnline()) {
          await DB.addEvent(eventData);
        } else {
          const events = await getPublicEvents();
          events.unshift(eventData);
          setPublicEvents(events.slice(0, 100));
        }

        adminEventMsg.textContent = 'Event published to main website successfully.';
        adminEventForm.reset();
        await renderPublicEvents();
      } catch (error) {
        adminEventMsg.textContent = 'Could not publish event. Check file size and try again.';
        console.error('Event error:', error);
      }
    });
  }

  const adminGalleryForm = document.querySelector('[data-admin-gallery-form]');
  const adminGalleryMsg = document.querySelector('[data-admin-gallery-msg]');

  if (adminGalleryForm && adminGalleryMsg) {
    adminGalleryForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!hasRoleSession('admin')) {
        adminGalleryMsg.textContent = 'Admin authentication required.';
        return;
      }

      try {
        const data = new FormData(adminGalleryForm);
        const caption = (data.get('caption') || '').toString().trim();
        const imageUrl = (data.get('image_url') || '').toString().trim();
        const videoUrl = (data.get('video_url') || '').toString().trim();
        const imageFile = data.get('image_file');
        const videoFile = data.get('video_file');

        if (!caption) {
          adminGalleryMsg.textContent = 'Caption is required.';
          return;
        }

        const imageFileData = imageFile && imageFile.size ? await readFileAsDataUrl(imageFile) : '';
        const videoFileData = videoFile && videoFile.size ? await readFileAsDataUrl(videoFile) : '';
        const finalImage = imageFileData || imageUrl;
        const finalVideo = videoFileData || videoUrl;

        if (!finalImage && !finalVideo) {
          adminGalleryMsg.textContent = 'Provide an image or video URL/file.';
          return;
        }

        const galleryData = {
          id: Date.now().toString(),
          caption: caption,
          image: finalImage,
          video: finalVideo,
          createdAt: new Date().toISOString()
        };

        // Add to Firebase or localStorage
        if (window.DB && DB.isOnline()) {
          await DB.addGalleryItem(galleryData);
        } else {
          const posts = await getGalleryPosts();
          posts.unshift(galleryData);
          setGalleryPosts(posts.slice(0, 120));
        }

        adminGalleryMsg.textContent = 'Media published to main gallery.';
        adminGalleryForm.reset();
        await renderGallery();
      } catch (error) {
        adminGalleryMsg.textContent = 'Could not publish media. Check file size and try again.';
        console.error('Gallery error:', error);
      }
    });
  }

  const memberNoticeBox = document.querySelector('[data-member-notice]');
  if (memberNoticeBox) {
    (async function() {
      let notice = '';
      if (window.DB && DB.isOnline()) {
        try {
          notice = await DB.getNotice();
        } catch (error) {
          console.error('Notice fetch error:', error);
        }
      } else {
        notice = localStorage.getItem('infotess_notice') || '';
      }
      
      if (notice) {
        memberNoticeBox.textContent = notice;
      }
    })();
  }

  initMainCarousel();
  renderPublicEvents();
  renderGallery();
  renderMainHighlights();
  renderMemberSummary();
  renderMemberPaymentHistory();
  renderAdminDashboard();

  let authStarted = false;
  function startAuthOnce() {
    if (authStarted) {
      return;
    }
    authStarted = true;
    initAuth();
  }

  if (!initAdminConsoleGate(startAuthOnce)) {
    startAuthOnce();
  }
})();










