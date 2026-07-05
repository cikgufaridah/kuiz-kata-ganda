import { ref, onValue, remove } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-database.js";
import { database } from "./firebase.js";

const QUIZ_PATH = "kuiz-kata-ganda";

let allResults = [];

const resultList = document.getElementById("resultList");
const searchInput = document.getElementById("searchInput");
const totalMurid = document.getElementById("totalMurid");
const purataMarkah = document.getElementById("purataMarkah");
const markahTertinggi = document.getElementById("markahTertinggi");

function loadResults() {
  const resultRef = ref(database, QUIZ_PATH);

  onValue(resultRef, (snapshot) => {
    allResults = [];

    snapshot.forEach((childSnapshot) => {
      allResults.push({
        id: childSnapshot.key,
        ...childSnapshot.val()
      });
    });

    allResults.sort((a, b) => b.markah - a.markah);

    displaySummary(allResults);
    displayResults(allResults);
  });
}

function displaySummary(data) {
  if (data.length === 0) {
    totalMurid.textContent = "0";
    purataMarkah.textContent = "0%";
    markahTertinggi.textContent = "0";
    return;
  }

  const total = data.length;
  const purata = Math.round(
    data.reduce((sum, r) => sum + Number(r.peratus || 0), 0) / total
  );

  const tertinggi = Math.max(...data.map(r => Number(r.markah || 0)));

  totalMurid.textContent = total;
  purataMarkah.textContent = purata + "%";
  markahTertinggi.textContent = tertinggi;
}

function displayResults(data) {
  if (data.length === 0) {
    resultList.innerHTML = "<p>Belum ada rekod murid.</p>";
    return;
  }

  let html = `
    <table>
      <tr>
        <th>Ranking</th>
        <th>Nama</th>
        <th>Kelas</th>
        <th>Markah</th>
        <th>Peratus</th>
        <th>Tarikh/Masa</th>
      </tr>
  `;

  data.forEach((r, index) => {
    html += `
      <tr>
        <td>${index + 1}</td>
        <td>${r.nama || "-"}</td>
        <td>${r.kelas || "-"}</td>
        <td>${r.markah || 0}/${r.jumlah || 0}</td>
        <td>${r.peratus || 0}%</td>
        <td>${r.masa || "-"}</td>
      </tr>
    `;
  });

  html += "</table>";
  resultList.innerHTML = html;
}

window.searchResult = function () {
  const keyword = searchInput.value.toLowerCase();

  const filtered = allResults.filter(r =>
    (r.nama || "").toLowerCase().includes(keyword) ||
    (r.kelas || "").toLowerCase().includes(keyword)
  );

  displayResults(filtered);
};

window.downloadCSV = function () {
  if (allResults.length === 0) {
    alert("Tiada rekod untuk dimuat turun.");
    return;
  }

  let csv = "Ranking,Nama,Kelas,Markah,Jumlah,Peratus,Tarikh/Masa\n";

  allResults.forEach((r, index) => {
    csv += `${index + 1},"${r.nama}","${r.kelas}",${r.markah},${r.jumlah},${r.peratus}%,"${r.masa}"\n`;
  });

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "keputusan-kuiz-kata-ganda.csv";
  a.click();

  URL.revokeObjectURL(url);
};

window.clearResults = async function () {
  const confirmDelete = confirm("Padam semua rekod Kuiz Kata Ganda?");

  if (!confirmDelete) return;

  await remove(ref(database, QUIZ_PATH));
  alert("Semua rekod telah dipadam.");
};

loadResults();