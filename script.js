const namaInput = document.getElementById('namaInput');
const tambahBtn = document.getElementById('tambahBtn');
const tampilkanBtn = document.getElementById('tampilkanBtn');
const tabelBody = document.querySelector('#tabelAntrian tbody');
const notif = document.getElementById('notif');
const downloadBtn = document.getElementById('downloadBtn');
const hapusSemuaBtn = document.getElementById('hapusSemuaBtn');

let antrian = JSON.parse(localStorage.getItem('antrian')) || [];
renderTabel();

// Tambah antrian baru
tambahBtn.onclick = () => {
  const nama = namaInput.value.trim();
  if (!nama) return alert('Masukkan nama!');
  
  const nomor = String(antrian.length + 1).padStart(3, '0');
  const waktu = new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  const baru = { nomor, nama, status: 'Belum Dipanggil', waktu };
  
  antrian.push(baru);
  localStorage.setItem('antrian', JSON.stringify(antrian));
  namaInput.value = '';
  renderTabel();
};

// Tampilkan ke layar
tampilkanBtn.onclick = () => {
  window.open('display.html', '_blank');
};

// Render tabel
function renderTabel() {
  tabelBody.innerHTML = '';
  antrian.forEach((a, i) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td class="num">${a.nomor}</td>
      <td>${a.nama}</td>
      <td>
        <select class="status-select" data-index="${i}">
          <option value="Belum Dipanggil" ${a.status === 'Belum Dipanggil' ? 'selected' : ''}>Belum Dipanggil</option>
          <option value="Dipanggil" ${a.status === 'Dipanggil' ? 'selected' : ''}>Dipanggil</option>
          <option value="Selesai" ${a.status === 'Selesai' ? 'selected' : ''}>Selesai</option>
        </select>
      </td>
      <td>${a.waktu}</td>
      <td><button class="delete-btn" data-index="${i}">🗑️</button></td>
    `;
    tabelBody.appendChild(row);
  });

  // Delete satu
  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.onclick = () => {
      antrian.splice(btn.dataset.index, 1);
      localStorage.setItem('antrian', JSON.stringify(antrian));
      renderTabel();
    };
  });

  // Ubah status
  document.querySelectorAll('.status-select').forEach(sel => {
    sel.onchange = () => {
      const index = sel.dataset.index;
      antrian[index].status = sel.value;
      localStorage.setItem('antrian', JSON.stringify(antrian));
      renderTabel();
      showNotif(`Status ${antrian[index].nama} - ${antrian[index].status}`);
      localStorage.setItem('panggil', JSON.stringify(antrian[index]));
    };
  });
}

// Hapus semua
hapusSemuaBtn.onclick = () => {
  if (antrian.length === 0) return alert('Tidak ada data untuk dihapus.');
  if (confirm('Yakin ingin menghapus semua antrian?')) {
    antrian = [];
    localStorage.removeItem('antrian');
    localStorage.removeItem('panggil');
    renderTabel();
    showNotif('Semua antrian dihapus ✅');
  }
};

// Download CSV
downloadBtn.onclick = () => {
  const csv = ['Nomor,Nama,Status,Waktu']
    .concat(antrian.map(a => `${a.nomor},${a.nama},${a.status},${a.waktu}`))
    .join('\n');
  
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'data_antrian.csv';
  a.click();
  URL.revokeObjectURL(url);
};

// Notifikasi
function showNotif(text) {
  notif.textContent = text;
  notif.classList.add('show');
  setTimeout(() => notif.classList.remove('show'), 4000);
}