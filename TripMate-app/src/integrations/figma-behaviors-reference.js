// Screen-local behavior adapted from the supplied TripMate exports.
export function login_registrasi(root) {

    function switchAuthTab(mode) {
      const loginTab = document.getElementById('tab-login');
      const regTab = document.getElementById('tab-register');
      const loginPanel = document.getElementById('panel-login');
      const regPanel = document.getElementById('panel-register');
      if (mode === 'login') {
        loginTab.className = 'py-gutter-sm rounded-sm bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change';
        regTab.className = 'py-gutter-sm rounded-sm text-on-surface-variant font-label text-label-lg transition-colors duration-state-change';
        loginTab.setAttribute('aria-selected', 'true');
        regTab.setAttribute('aria-selected', 'false');
        loginPanel.hidden = false;
        regPanel.hidden = true;
      } else {
        regTab.className = 'py-gutter-sm rounded-sm bg-primary text-on-primary font-label text-label-lg transition-colors duration-state-change';
        loginTab.className = 'py-gutter-sm rounded-sm text-on-surface-variant font-label text-label-lg transition-colors duration-state-change';
        regTab.setAttribute('aria-selected', 'true');
        loginTab.setAttribute('aria-selected', 'false');
        regPanel.hidden = false;
        loginPanel.hidden = true;
      }
    }
  root.querySelector('[data-action-click="0"]').addEventListener('click', function (event) { switchAuthTab('login') });
  root.querySelector('[data-action-click="1"]').addEventListener('click', function (event) { switchAuthTab('register') });
}

export function preferensi_wisata(root) {

    function toggleChip(btn) {
      const pressed = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', String(!pressed));
      const icon = btn.querySelector('.material-symbols-outlined');
      if (!pressed) {
        btn.className = 'inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary font-label text-label-md transition-colors duration-state-change';
        if (icon) icon.classList.remove('text-primary');
      } else {
        btn.className = 'inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-md transition-colors duration-state-change';
        if (icon) icon.classList.add('text-primary');
      }
    }
    function selectDuration(btn) {
      document.querySelectorAll('.dur-btn').forEach(b => {
        b.className = 'dur-btn py-gutter-md rounded-md border border-outline-variant bg-surface-container-low font-label text-label-lg text-on-surface';
      });
      btn.className = 'dur-btn py-gutter-md rounded-md border border-primary bg-primary-soft font-label text-label-lg text-on-primary-soft';
    }
  root.querySelector('[data-action-click="0"]').addEventListener('click', function (event) { toggleChip(this) });
  root.querySelector('[data-action-click="1"]').addEventListener('click', function (event) { toggleChip(this) });
  root.querySelector('[data-action-click="2"]').addEventListener('click', function (event) { toggleChip(this) });
  root.querySelector('[data-action-click="3"]').addEventListener('click', function (event) { toggleChip(this) });
  root.querySelector('[data-action-click="4"]').addEventListener('click', function (event) { toggleChip(this) });
  root.querySelector('[data-action-click="5"]').addEventListener('click', function (event) { toggleChip(this) });
  root.querySelector('[data-action-click="6"]').addEventListener('click', function (event) { toggleChip(this) });
  root.querySelector('[data-action-input="7"]').addEventListener('input', function (event) { document.getElementById('budget-display').textContent = 'Rp ' + Number(this.value).toLocaleString('id-ID') });
  root.querySelector('[data-action-click="8"]').addEventListener('click', function (event) { selectDuration(this) });
  root.querySelector('[data-action-click="9"]').addEventListener('click', function (event) { selectDuration(this) });
  root.querySelector('[data-action-click="10"]').addEventListener('click', function (event) { selectDuration(this) });
}

export function explore_destinasi(root) {

    let activeCategory = 'Semua';
    function setCategory(cat, btn) {
      activeCategory = cat;
      document.querySelectorAll('.cat-chip').forEach(c => {
        c.className = 'cat-chip shrink-0 px-gutter-lg py-gutter-sm rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-md';
      });
      btn.className = 'cat-chip shrink-0 px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary font-label text-label-md';
      filterDestinations();
    }
    function filterDestinations() {
      const query = document.getElementById('explore-search').value.toLowerCase();
      const region = document.getElementById('region-filter').value;
      const sort = document.getElementById('sort-filter').value;
      const list = document.getElementById('dest-list');
      const cards = Array.from(list.querySelectorAll('.dest-card'));
      cards.sort((a, b) => {
        if (sort === 'rating') {
          return parseFloat(b.dataset.rating) - parseFloat(a.dataset.rating);
        }
        return parseInt(a.dataset.order, 10) - parseInt(b.dataset.order, 10);
      });
      cards.forEach(card => {
        const matchCat = activeCategory === 'Semua' || card.dataset.cat === activeCategory;
        const matchRegion = region === 'Semua' || card.dataset.region === region;
        const matchQuery = !query || card.dataset.name.toLowerCase().includes(query) || card.dataset.region.toLowerCase().includes(query);
        card.hidden = !(matchCat && matchRegion && matchQuery);
        list.appendChild(card);
      });
      document.getElementById('explore-empty').hidden = cards.some(card => !card.hidden);
    }
  root.querySelector('[data-action-input="0"]').addEventListener('input', function (event) { filterDestinations() });
  root.querySelector('[data-action-click="1"]').addEventListener('click', function (event) { setCategory('Semua', this) });
  root.querySelector('[data-action-click="2"]').addEventListener('click', function (event) { setCategory('Sejarah & Budaya', this) });
  root.querySelector('[data-action-click="3"]').addEventListener('click', function (event) { setCategory('Belanja & Batik', this) });
  root.querySelector('[data-action-click="4"]').addEventListener('click', function (event) { setCategory('Kuliner', this) });
  root.querySelector('[data-action-click="5"]').addEventListener('click', function (event) { setCategory('Taman & Rekreasi', this) });
  root.querySelector('[data-action-click="6"]').addEventListener('click', function (event) { setCategory('Musik', this) });
  root.querySelector('[data-action-change="7"]').addEventListener('change', function (event) { filterDestinations() });
  root.querySelector('[data-action-change="8"]').addEventListener('change', function (event) { filterDestinations() });
  return { filterDestinations };
}

export function trip_planner(root) {

  root.querySelector('[data-action-click="1"]').addEventListener('click', function (event) { this.classList.toggle('bg-primary-soft'); this.classList.toggle('border-primary'); this.classList.toggle('text-on-primary-soft'); });
  root.querySelector('[data-action-click="2"]').addEventListener('click', function (event) { this.classList.toggle('bg-primary-soft'); this.classList.toggle('border-primary'); this.classList.toggle('text-on-primary-soft'); });
  root.querySelector('[data-action-click="3"]').addEventListener('click', function (event) { this.classList.toggle('bg-primary-soft'); this.classList.toggle('border-primary'); this.classList.toggle('text-on-primary-soft'); });
  root.querySelector('[data-action-click="4"]').addEventListener('click', function (event) { this.classList.toggle('bg-primary-soft'); this.classList.toggle('border-primary'); this.classList.toggle('text-on-primary-soft'); });
}

export function hasil_itinerary(root) {

    function showDay(day) {
      const b1 = document.getElementById('btn-day1');
      const b2 = document.getElementById('btn-day2');
      const l1 = document.getElementById('day1-list');
      const l2 = document.getElementById('day2-list');
      if (day === 1) {
        b1.className = 'py-gutter-sm rounded-sm bg-primary text-on-primary font-label text-label-md';
        b2.className = 'py-gutter-sm rounded-sm text-on-surface-variant font-label text-label-md';
        l1.hidden = false; l2.hidden = true;
      } else {
        b2.className = 'py-gutter-sm rounded-sm bg-primary text-on-primary font-label text-label-md';
        b1.className = 'py-gutter-sm rounded-sm text-on-surface-variant font-label text-label-md';
        l2.hidden = false; l1.hidden = true;
      }
    }
  root.querySelector('[data-action-click="0"]').addEventListener('click', function (event) { showDay(1) });
  root.querySelector('[data-action-click="1"]').addEventListener('click', function (event) { showDay(2) });
}

export function pilihan_tour_guide(root) {

    function selectTripType(type) {
      const guided = document.getElementById('opt-guided');
      const self = document.getElementById('opt-self');
      const cg = document.getElementById('check-guided');
      const cs = document.getElementById('check-self');
      const box = document.getElementById('guide-assignment-box');
      const cta = document.getElementById('trip-confirm-cta');
      const ctaLabel = document.getElementById('trip-confirm-label');
      if (type === 'guided') {
        guided.className = 'text-left rounded-lg bg-primary-soft border-2 border-primary p-gutter-lg flex flex-col gap-gutter-sm transition-colors';
        self.className = 'text-left rounded-lg bg-surface border border-outline-variant p-gutter-lg flex flex-col gap-gutter-sm transition-colors hover:border-primary';
        cg.textContent = 'check_circle'; cg.className = 'material-symbols-outlined text-[24px] text-primary';
        cs.textContent = 'radio_button_unchecked'; cs.className = 'material-symbols-outlined text-[24px] text-outline';
        box.hidden = false;
        cta.href = '#/pembayaran';
        ctaLabel.textContent = 'Lanjut ke Pembayaran';
      } else {
        self.className = 'text-left rounded-lg bg-primary-soft border-2 border-primary p-gutter-lg flex flex-col gap-gutter-sm transition-colors';
        guided.className = 'text-left rounded-lg bg-surface border border-outline-variant p-gutter-lg flex flex-col gap-gutter-sm transition-colors hover:border-primary';
        cs.textContent = 'check_circle'; cs.className = 'material-symbols-outlined text-[24px] text-primary';
        cg.textContent = 'radio_button_unchecked'; cg.className = 'material-symbols-outlined text-[24px] text-outline';
        box.hidden = true;
        cta.href = '#/self-guided-trip';
        ctaLabel.textContent = 'Mulai Self-Guided Trip';
      }
    }
  root.querySelector('[data-action-click="0"]').addEventListener('click', function (event) { selectTripType('guided') });
  root.querySelector('[data-action-click="1"]').addEventListener('click', function (event) { selectTripType('self') });
  return { selectTripType };
}

export function my_trips(root) {

    function switchTripTab(tab) {
      const tu = document.getElementById('tab-upcoming');
      const tc = document.getElementById('tab-completed');
      const pu = document.getElementById('panel-upcoming');
      const pc = document.getElementById('panel-completed');
      if (tab === 'upcoming') {
        tu.className = 'py-gutter-sm rounded-sm bg-primary text-on-primary font-label text-label-md';
        tc.className = 'py-gutter-sm rounded-sm text-on-surface-variant font-label text-label-md';
        pu.hidden = false; pc.hidden = true;
      } else {
        tc.className = 'py-gutter-sm rounded-sm bg-primary text-on-primary font-label text-label-md';
        tu.className = 'py-gutter-sm rounded-sm text-on-surface-variant font-label text-label-md';
        pc.hidden = false; pu.hidden = true;
      }
    }
  root.querySelector('[data-action-click="0"]').addEventListener('click', function (event) { switchTripTab('upcoming') });
  root.querySelector('[data-action-click="1"]').addEventListener('click', function (event) { switchTripTab('completed') });
  root.querySelector('[data-action-submit="2"]').addEventListener('submit', function (event) { event.preventDefault(); document.getElementById('review-saved').hidden = false; });
}

export function admin_kelola_destinasi(root) {

    function switchAdminTab(key) {
      ['dest', 'kat', 'wil'].forEach(k => {
        document.getElementById('p-' + k).hidden = (k !== key);
        document.getElementById('t-' + k).className = (k === key)
          ? 'py-gutter-sm rounded-sm bg-primary text-on-primary font-label text-label-md'
          : 'py-gutter-sm rounded-sm text-on-surface-variant font-label text-label-md';
      });
    }
  root.querySelector('[data-action-click="0"]').addEventListener('click', function (event) { switchAdminTab('dest') });
  root.querySelector('[data-action-click="1"]').addEventListener('click', function (event) { switchAdminTab('kat') });
  root.querySelector('[data-action-click="2"]').addEventListener('click', function (event) { switchAdminTab('wil') });
}

export function admin_kelola_guide(root) {

    function toggleAvailability(btn) {
      const card = btn.closest('article');
      const badge = card.querySelector('span.rounded-full');
      if (badge.textContent.trim() === 'Tersedia') {
        badge.textContent = 'Bertugas';
        badge.className = 'px-gutter-sm py-gutter-xs rounded-full bg-warning-soft text-on-warning-soft font-label text-label-sm';
      } else {
        badge.textContent = 'Tersedia';
        badge.className = 'px-gutter-sm py-gutter-xs rounded-full bg-success-soft text-on-success-soft font-label text-label-sm';
      }
    }
  root.querySelector('[data-action-click="0"]').addEventListener('click', function (event) { toggleAvailability(this) });
  root.querySelector('[data-action-click="1"]').addEventListener('click', function (event) { toggleAvailability(this) });
  root.querySelector('[data-action-click="2"]').addEventListener('click', function (event) { toggleAvailability(this) });
}

export function guide_detail_penugasan(root) {

    function respondAssignment(decision) {
      const badge = document.getElementById('badge-status');
      const waBtn = document.getElementById('guide-wa-btn');
      const row = document.getElementById('accept-reject-row');
      badge.textContent = decision;
      row.hidden = true;
      if (decision === 'Diterima') {
        badge.className = 'px-gutter-sm py-gutter-xs rounded-full bg-success-soft text-on-success-soft font-label text-label-sm shrink-0';
        waBtn.hidden = false;
      } else {
        badge.className = 'px-gutter-sm py-gutter-xs rounded-full bg-error-container text-on-error-container font-label text-label-sm shrink-0';
        waBtn.hidden = true;
      }
    }
  root.querySelector('[data-action-click="0"]').addEventListener('click', function (event) { respondAssignment('Diterima') });
  root.querySelector('[data-action-click="1"]').addEventListener('click', function (event) { respondAssignment('Ditolak') });
}

export function guide_update_status(root) {

    function setGuideStatus(label, btn) {
      document.getElementById('current-status-label').textContent = label;
      document.querySelectorAll('.status-opt').forEach(b => {
        b.className = 'status-opt rounded-lg bg-surface border border-outline-variant p-gutter-lg flex items-center justify-between text-left transition-colors hover:border-primary';
        const icon = b.querySelector('span.material-symbols-outlined:last-child');
        if (icon) { icon.textContent = 'radio_button_unchecked'; icon.className = 'material-symbols-outlined text-[22px] text-outline'; }
      });
      btn.className = 'status-opt rounded-lg bg-primary-soft border-2 border-primary p-gutter-lg flex items-center justify-between text-left transition-colors';
      const activeIcon = btn.querySelector('span.material-symbols-outlined:last-child');
      if (activeIcon) { activeIcon.textContent = 'check_circle'; activeIcon.className = 'material-symbols-outlined text-[22px] text-primary'; }
    }
  root.querySelector('[data-action-click="0"]').addEventListener('click', function (event) { setGuideStatus('Terima', this) });
  root.querySelector('[data-action-click="1"]').addEventListener('click', function (event) { setGuideStatus('Berjalan', this) });
  root.querySelector('[data-action-click="2"]').addEventListener('click', function (event) { setGuideStatus('Selesai', this) });
  root.querySelector('[data-action-click="3"]').addEventListener('click', function (event) { document.getElementById('status-toast').hidden = false; });
}

export function self_guided_trip(root) {

    let checkedCount = 1;
    let totalSpent = 55000;
    function checkInStop(num) {
      const badge = document.getElementById('badge-stop-' + num);
      const btn = document.getElementById('btn-checkin-' + num);
      if (btn.disabled) return;
      btn.disabled = true;
      btn.className = 'py-gutter-sm px-gutter-md rounded-md bg-success-soft text-on-success-soft font-label text-label-md inline-flex items-center justify-center gap-gutter-xs';
      btn.innerHTML = '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">check_circle</span><span>Tercatat</span>';
      badge.className = 'px-gutter-sm py-gutter-xs rounded-full bg-success-soft text-on-success-soft font-label text-label-sm';
      badge.textContent = 'Sudah Check-in';
      checkedCount++;
      const pct = Math.round((checkedCount / 3) * 100);
      document.getElementById('progress-label').textContent = checkedCount + '/3 Destinasi (' + pct + '%)';
      document.getElementById('progress-fill').style.width = pct + '%';
    }
    function openRouteToast(name) {
      document.getElementById('route-toast-text').textContent = 'Menampilkan rute menuju ' + name + ' di peta.';
      document.getElementById('route-toast').hidden = false;
    }
    function addExpense() {
      const input = document.getElementById('exp-amount');
      const val = parseInt(input.value, 10);
      if (!isNaN(val) && val > 0) {
        totalSpent += val;
        document.getElementById('spent-val').textContent = 'Rp ' + totalSpent.toLocaleString('id-ID');
        input.value = '';
      }
    }
  root.querySelector('[data-action-click="0"]').addEventListener('click', function (event) { openRouteToast('Kampung Batik Laweyan') });
  root.querySelector('[data-action-click="1"]').addEventListener('click', function (event) { openRouteToast('Lokananta Bloc') });
  root.querySelector('[data-action-click="2"]').addEventListener('click', function (event) { checkInStop(2) });
  root.querySelector('[data-action-click="3"]').addEventListener('click', function (event) { openRouteToast('Pasar Gede Hardjonagoro') });
  root.querySelector('[data-action-click="4"]').addEventListener('click', function (event) { checkInStop(3) });
  root.querySelector('[data-action-click="5"]').addEventListener('click', function (event) { document.getElementById('route-toast').hidden = true });
  root.querySelector('[data-action-submit="6"]').addEventListener('submit', function (event) { event.preventDefault(); addExpense(); });
}

export function pembayaran(root) {

    function recalcTotal() {
      const checked = document.getElementById('chk-premium').checked;
      document.getElementById('premium-fee-label').textContent = checked ? 'Rp 15.000' : 'Rp 0';
      document.getElementById('total-pay').textContent = checked ? 'Rp 315.000' : 'Rp 300.000';
    }
    function selectPayMethod(btn) {
      document.querySelectorAll('.pay-method').forEach(b => {
        b.className = 'pay-method rounded-lg bg-surface border border-outline-variant p-gutter-md flex items-center justify-between text-left hover:border-primary';
        const icon = b.querySelector('span.material-symbols-outlined:last-child');
        if (icon) { icon.textContent = 'radio_button_unchecked'; icon.className = 'material-symbols-outlined text-[22px] text-outline'; }
      });
      btn.className = 'pay-method rounded-lg bg-primary-soft border-2 border-primary p-gutter-md flex items-center justify-between text-left';
      const activeIcon = btn.querySelector('span.material-symbols-outlined:last-child');
      if (activeIcon) { activeIcon.textContent = 'check_circle'; activeIcon.className = 'material-symbols-outlined text-[22px] text-primary'; }
    }
  root.querySelector('[data-action-change="0"]').addEventListener('change', function (event) { recalcTotal() });
  root.querySelector('[data-action-click="1"]').addEventListener('click', function (event) { selectPayMethod(this) });
  root.querySelector('[data-action-click="2"]').addEventListener('click', function (event) { selectPayMethod(this) });
  root.querySelector('[data-action-click="3"]').addEventListener('click', function (event) { selectPayMethod(this) });
}

export function bantuan(root) {

    let tktNum = 205;
    function submitTicket() {
      const subj = document.getElementById('ticket-subject').value.trim();
      const role = document.getElementById('ticket-role').value;
      if (!subj) return;
      const list = document.getElementById('ticket-list');
      const card = document.createElement('article');
      card.className = 'rounded-lg bg-surface border border-primary p-gutter-lg flex flex-col gap-gutter-xs shadow-sm';
      card.innerHTML = '<div class="flex items-center justify-between"><span class="font-mono text-mono-md text-primary tabular-nums">#TKT-' + tktNum + '</span><span class="px-gutter-sm py-gutter-xs rounded-full bg-secondary-soft text-on-secondary-soft font-label text-label-sm">Terkirim</span></div><h3 class="font-title text-title-md text-on-surface"></h3><p class="font-body text-body-sm text-on-surface-variant">Baru saja • ' + '</p>';
      card.querySelector('h3').textContent = subj;
      card.querySelector('p').textContent = 'Baru saja • ' + role;
      list.prepend(card);
      tktNum++;
      document.getElementById('ticket-subject').value = '';
      document.getElementById('ticket-body').value = '';
    }
  root.querySelector('[data-action-submit="0"]').addEventListener('submit', function (event) { event.preventDefault(); submitTicket(); });
}

export function admin_pesan(root) {

    function replyTicket(id) {
      document.getElementById('feedback-tkt-' + id).hidden = false;
      document.getElementById('reply-tkt-' + id).value = '';
    }
    function resolveTicket(id) {
      const st = document.getElementById('status-tkt-' + id);
      st.textContent = 'Selesai';
      st.className = 'px-gutter-sm py-gutter-xs rounded-full bg-success-soft text-on-success-soft font-label text-label-sm';
    }
  root.querySelector('[data-action-click="0"]').addEventListener('click', function (event) { replyTicket(1) });
  root.querySelector('[data-action-click="1"]').addEventListener('click', function (event) { resolveTicket(1) });
  root.querySelector('[data-action-click="2"]').addEventListener('click', function (event) { replyTicket(2) });
  root.querySelector('[data-action-click="3"]').addEventListener('click', function (event) { resolveTicket(2) });
}

export function admin_penugasan(root) {

    function assignGuide(id) {
      const badge = document.getElementById('assign-badge-' + id);
      badge.textContent = 'Ditugaskan';
      badge.className = 'px-gutter-sm py-gutter-xs rounded-full bg-primary-soft text-on-primary-soft font-label text-label-sm';
      document.getElementById('assign-msg-' + id).hidden = false;
    }
  root.querySelector('[data-action-click="0"]').addEventListener('click', function (event) { assignGuide(1) });
  root.querySelector('[data-action-click="1"]').addEventListener('click', function (event) { assignGuide(2) });
}

export function instruksi_pembayaran(root) {

    function setPaymentState(state) {
      const badge = document.getElementById('inst-status-badge');
      badge.textContent = state;
      document.getElementById('state-lunas').hidden = true;
      document.getElementById('state-ditolak').hidden = true;
      document.getElementById('state-kedaluwarsa').hidden = true;
      if (state === 'Lunas') {
        badge.className = 'px-gutter-sm py-gutter-xs rounded-full bg-success-soft text-on-success-soft font-label text-label-sm shrink-0';
        document.getElementById('state-lunas').hidden = false;
      } else if (state === 'Ditolak') {
        badge.className = 'px-gutter-sm py-gutter-xs rounded-full bg-error-container text-on-error-container font-label text-label-sm shrink-0';
        document.getElementById('state-ditolak').hidden = false;
      } else if (state === 'Kedaluwarsa') {
        badge.className = 'px-gutter-sm py-gutter-xs rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm shrink-0';
        document.getElementById('state-kedaluwarsa').hidden = false;
      } else {
        badge.className = 'px-gutter-sm py-gutter-xs rounded-full bg-warning-soft text-on-warning-soft font-label text-label-sm shrink-0';
      }
    }
  root.querySelector('[data-action-click="0"]').addEventListener('click', function (event) { document.getElementById('copy-msg').hidden = false; });
  root.querySelector('[data-action-change="1"]').addEventListener('change', function (event) { document.getElementById('file-label').textContent = this.files[0] ? this.files[0].name : 'bukti_transfer_simulasi.jpg'; });
  root.querySelector('[data-action-click="2"]').addEventListener('click', function (event) { setPaymentState('Menunggu Verifikasi') });
  root.querySelector('[data-action-click="3"]').addEventListener('click', function (event) { setPaymentState('Menunggu Verifikasi') });
  root.querySelector('[data-action-click="4"]').addEventListener('click', function (event) { setPaymentState('Lunas') });
  root.querySelector('[data-action-click="5"]').addEventListener('click', function (event) { setPaymentState('Ditolak') });
  root.querySelector('[data-action-click="6"]').addEventListener('click', function (event) { setPaymentState('Kedaluwarsa') });
  root.querySelector('[data-action-click="7"]').addEventListener('click', function (event) { document.getElementById('file-label').textContent = 'Pilih Ulang Bukti Transfer'; });
  return { setPaymentState };
}

export function admin_verifikasi(root) {

    function toggleProof(id) {
      const box = document.getElementById('proof-box-' + id);
      box.hidden = !box.hidden;
    }
    function verifyPay(id, status) {
      const badge = document.getElementById('verif-badge-' + id);
      badge.textContent = status;
      badge.className = status === 'Lunas'
        ? 'px-gutter-sm py-gutter-xs rounded-full bg-success-soft text-on-success-soft font-label text-label-sm'
        : 'px-gutter-sm py-gutter-xs rounded-full bg-error-container text-on-error-container font-label text-label-sm';
    }
  root.querySelector('[data-action-click="0"]').addEventListener('click', function (event) { toggleProof(1) });
  root.querySelector('[data-action-click="1"]').addEventListener('click', function (event) { verifyPay(1, 'Lunas') });
  root.querySelector('[data-action-click="2"]').addEventListener('click', function (event) { verifyPay(1, 'Ditolak') });
  root.querySelector('[data-action-click="3"]').addEventListener('click', function (event) { toggleProof(2) });
  root.querySelector('[data-action-click="4"]').addEventListener('click', function (event) { verifyPay(2, 'Lunas') });
  root.querySelector('[data-action-click="5"]').addEventListener('click', function (event) { verifyPay(2, 'Ditolak') });
}

export function e_receipt(root) {

  root.querySelector('[data-action-click="0"]').addEventListener('click', function (event) { document.getElementById('dl-toast').hidden = false; });
}

export function riwayat_pembayaran(root) {

    function completeRefund() {
      const badge = document.getElementById('refund-badge');
      badge.textContent = 'Dikembalikan';
      badge.className = 'px-gutter-sm py-gutter-xs rounded-full bg-success-soft text-on-success-soft font-label text-label-sm';
      const txt = document.getElementById('refund-state-text');
      txt.textContent = 'Dana Dikembalikan (Rp 300.000)';
      txt.className = 'font-label text-label-md text-success';
      document.getElementById('btn-sim-refund').hidden = true;
    }
  root.querySelector('[data-action-click="0"]').addEventListener('click', function (event) { completeRefund() });
}

export function admin_pencairan(root) {

    function markPaidOut(id) {
      const badge = document.getElementById('payout-badge-' + id);
      badge.textContent = 'Sudah Dicairkan';
      badge.className = 'px-gutter-sm py-gutter-xs rounded-full bg-success-soft text-on-success-soft font-label text-label-sm';
      document.getElementById('payout-btn-' + id).hidden = true;
    }
  root.querySelector('[data-action-click="0"]').addEventListener('click', function (event) { markPaidOut(1) });
}

export function beri_rating(root) {

    const labels = { 1: '1/5 Kurang', 2: '2/5 Cukup', 3: '3/5 Lumayan', 4: '4/5 Baik', 5: '5/5 Sangat Baik' };
    function setStars(destId, count) {
      const group = document.querySelector(`[data-rating-group="${destId}"]`);
      const buttons = group.querySelectorAll('.star-btn');
      buttons.forEach((btn, idx) => {
        const icon = btn.querySelector('.material-symbols-outlined');
        if (idx < count) {
          btn.className = 'star-btn p-1 text-secondary-container';
          icon.style.fontVariationSettings = "'FILL' 1";
        } else {
          btn.className = 'star-btn p-1 text-outline-variant';
          icon.style.fontVariationSettings = "'FILL' 0";
        }
      });
      document.getElementById('label-dest-' + destId).textContent = labels[count];
    }
    function submitRatings(e) {
      e.preventDefault();
      document.getElementById('rating-form').hidden = true;
      document.getElementById('rating-success').hidden = false;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  root.querySelector('[data-action-submit="0"]').addEventListener('submit', function (event) { submitRatings(event) });
  root.querySelector('[data-action-click="1"]').addEventListener('click', function (event) { setStars(1, 1) });
  root.querySelector('[data-action-click="2"]').addEventListener('click', function (event) { setStars(1, 2) });
  root.querySelector('[data-action-click="3"]').addEventListener('click', function (event) { setStars(1, 3) });
  root.querySelector('[data-action-click="4"]').addEventListener('click', function (event) { setStars(1, 4) });
  root.querySelector('[data-action-click="5"]').addEventListener('click', function (event) { setStars(1, 5) });
  root.querySelector('[data-action-click="6"]').addEventListener('click', function (event) { setStars(2, 1) });
  root.querySelector('[data-action-click="7"]').addEventListener('click', function (event) { setStars(2, 2) });
  root.querySelector('[data-action-click="8"]').addEventListener('click', function (event) { setStars(2, 3) });
  root.querySelector('[data-action-click="9"]').addEventListener('click', function (event) { setStars(2, 4) });
  root.querySelector('[data-action-click="10"]').addEventListener('click', function (event) { setStars(2, 5) });
  root.querySelector('[data-action-click="11"]').addEventListener('click', function (event) { setStars(3, 1) });
  root.querySelector('[data-action-click="12"]').addEventListener('click', function (event) { setStars(3, 2) });
  root.querySelector('[data-action-click="13"]').addEventListener('click', function (event) { setStars(3, 3) });
  root.querySelector('[data-action-click="14"]').addEventListener('click', function (event) { setStars(3, 4) });
  root.querySelector('[data-action-click="15"]').addEventListener('click', function (event) { setStars(3, 5) });
}

export function admin_kelola_ulasan(root) {

    let activeFilter = 'Semua';
    function filterReviews(status, btn) {
      activeFilter = status;
      document.querySelectorAll('.rev-chip').forEach(c => {
        c.className = 'rev-chip shrink-0 px-gutter-lg py-gutter-sm rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-md';
      });
      btn.className = 'rev-chip shrink-0 px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary font-label text-label-md';
      document.querySelectorAll('.rev-card').forEach(card => {
        card.hidden = activeFilter !== 'Semua' && card.dataset.status !== activeFilter;
      });
    }
    function toggleReview(btn) {
      const card = btn.closest('.rev-card');
      const badge = card.querySelector('.rev-badge');
      const statVis = document.getElementById('stat-visible');
      const statHid = document.getElementById('stat-hidden');
      if (card.dataset.status === 'Ditampilkan') {
        card.dataset.status = 'Disembunyikan';
        card.className = 'rev-card rounded-lg bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-gutter-sm';
        badge.className = 'rev-badge px-gutter-sm py-gutter-xs rounded-full bg-error-container text-on-error-container font-label text-label-sm shrink-0';
        badge.textContent = 'Disembunyikan';
        btn.className = 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-primary text-on-primary font-label text-label-md';
        btn.innerHTML = '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">visibility</span><span>Tampilkan</span>';
        statVis.textContent = parseInt(statVis.textContent, 10) - 1;
        statHid.textContent = parseInt(statHid.textContent, 10) + 1;
      } else {
        card.dataset.status = 'Ditampilkan';
        card.className = 'rev-card rounded-lg bg-surface border border-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-sm';
        badge.className = 'rev-badge px-gutter-sm py-gutter-xs rounded-full bg-success-soft text-on-success-soft font-label text-label-sm shrink-0';
        badge.textContent = 'Ditampilkan';
        btn.className = 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-surface-container-low border border-outline-variant text-on-surface font-label text-label-md hover:border-error';
        btn.innerHTML = '<span class="material-symbols-outlined text-[16px]" aria-hidden="true">visibility_off</span><span>Sembunyikan</span>';
        statVis.textContent = parseInt(statVis.textContent, 10) + 1;
        statHid.textContent = parseInt(statHid.textContent, 10) - 1;
      }
      if (activeFilter !== 'Semua' && card.dataset.status !== activeFilter) {
        card.hidden = true;
      }
    }
  root.querySelector('[data-action-click="0"]').addEventListener('click', function (event) { filterReviews('Semua', this) });
  root.querySelector('[data-action-click="1"]').addEventListener('click', function (event) { filterReviews('Ditampilkan', this) });
  root.querySelector('[data-action-click="2"]').addEventListener('click', function (event) { filterReviews('Disembunyikan', this) });
  root.querySelector('[data-action-click="3"]').addEventListener('click', function (event) { toggleReview(this) });
  root.querySelector('[data-action-click="4"]').addEventListener('click', function (event) { toggleReview(this) });
  root.querySelector('[data-action-click="5"]').addEventListener('click', function (event) { toggleReview(this) });
}
