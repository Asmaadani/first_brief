// ===============================
// RÉCUPÉRATION DES ÉLÉMENTS HTML
// ===============================
const form = document.getElementById("demandeForm");
const tableBody = document.getElementById("tableBody");
const dateAffichee = document.getElementById("dateAffichee");

// ===============================
// VARIABLES DE PAGINATION
// ===============================
const demandesParPage = 5;   // nbrd de demande f page
let pageActuelle = 1;        // page li hna fiha
let dateCourante = "";      //date li khdamin 3liha

// Tableau
let demandes = [];

// localstrorage
const dataStockee = localStorage.getItem("demandes");

if (dataStockee) {
    demandes = JSON.parse(dataStockee);
}

function sauvegarderDemandes() {
    localStorage.setItem("demandes", JSON.stringify(demandes));
}

if (demandes.length > 0) {
    dateCourante = demandes[demandes.length - 1].date;
    pageActuelle = 1;
    afficherDemandesParDate(dateCourante);
}


// ===============================
// SUBMIT DU FORMULAIRE
// ===============================
form.addEventListener("submit", function (e) {
    e.preventDefault(); // nhebsso refresh diyal form

    //njibo 9iyam mn input
    const nom = document.getElementById("nom").value;
    const prenom = document.getElementById("prenom").value;
    const tel = document.getElementById("tel").value;
    const email = document.getElementById("email").value;
    const motif = document.getElementById("motif").value;
    const date = document.getElementById("date").value;
    const heure = document.getElementById("heure").value;

    // نفلتر الطلبات ديال نفس النهار
    const demandesDuJour = demandes.filter(d => d.date === date);

    // ما نفوتوش 20 مريض فنهار واحد
    if (demandesDuJour.length >= 20) {
        alert("Nombre maximum de patients atteint pour cette date");
        return;
    }

    // n3mr variable demande b values li dkhlo
    const demande = {
        id: Date.now(), // ID UNIQUE
        nom,
        prenom,
        tel,
        email,
        motif,
        date,
        heure
    };

    // nzid kolchi f tableau
    demandes.push(demande);

    afficherMessage("Demande ajoutée avec succès", "success");
    sauvegarderDemandes();

    //n3yno date jdida w page lwla
    dateCourante = date;
    pageActuelle = 1;

    //t afficha les demandes diyal dik date
    afficherDemandesParDate(dateCourante);

    // نفرغ الفورم
    form.reset();
});


// =============================Delete==================
tableBody.addEventListener("click", function (e) {

    if (e.target.classList.contains("delete-btn")) {

        const confirmDelete = confirm("Voulez-vous vraiment supprimer cette demande ?");

        if (!confirmDelete) return;

        const id = Number(e.target.dataset.id);

        demandes = demandes.filter(d => d.id !== id);
        sauvegarderDemandes();

        afficherDemandesParDate(dateCourante);
        afficherMessage("Demande supprimée avec succès", "error");
    }
});


// ===============================
// AFFICHAGE DES DEMANDES PAR DATE
// ===============================
function afficherDemandesParDate(dateSelectionnee) {

    // نفرغ table قبل ما نعاود نعمرها
    tableBody.innerHTML = "";

    // نجيب غير الطلبات ديال داك النهار
    const demandesDuJour = demandes.filter(d => d.date === dateSelectionnee);

    // حساب البداية و النهاية ديال pagination
    const debut = (pageActuelle - 1) * demandesParPage;
    const fin = debut + demandesParPage;

    // الطلبات اللي غادي يتعرضو فهاد الصفحة
    const demandesAPresenter = demandesDuJour.slice(debut, fin);

    demandesAPresenter.forEach((demande) => {

        const tr = document.createElement("tr");      // نخلق rows فـ table

        tr.innerHTML = `
            <td>${demande.nom} ${demande.prenom}</td>
            <td>${demande.tel}</td>
            <td>${demande.email}<br>${demande.motif}</td>
            <td>${demande.heure}</td>
            <td>
                <button class="action-btn delete-btn" data-id="${demande.id}">
                    Delete
                </button>
            </td>
        `;

        tableBody.appendChild(tr);
    });

    // نعرض التاريخ اللي خدام عليه
    dateAffichee.textContent = dateSelectionnee;

    // نولد pagination
    genererPagination(demandesDuJour.length);
}


// ===============================
// GÉNÉRATION DE LA PAGINATION
// ===============================
function genererPagination(totalDemandes) {

    const pagination = document.querySelector(".pagination");
    pagination.innerHTML = "";

    // عدد الصفحات
    const totalPages = Math.ceil(totalDemandes / demandesParPage);

    // ===== Bouton Précédent =====
    const btnPrev = document.createElement("button");
    btnPrev.textContent = "Précédent";

    btnPrev.onclick = () => {

        if (pageActuelle > 1) {
            // ila mazal f nefs date kheli li nefs date w rj3 li l page précedente
            pageActuelle--;
            afficherDemandesParDate(dateCourante);
        } else {
            // ila kont f page 1 kanrj3 l akhir page f date li 9bl 
            dateCourante = jourPrecedent(dateCourante);

            const demandesDuJour = demandes.filter(d => d.date === dateCourante);
            const totalPagesJour = Math.ceil(demandesDuJour.length / demandesParPage) || 1;

            pageActuelle = totalPagesJour;  //page l7aliya hiya akhir whda f la date précedente
            afficherDemandesParDate(dateCourante);  //bach n3awd n afficher tableau
        }
    };

    pagination.appendChild(btnPrev);

    // ===== Numéros des pages =====
    for (let i = 1; i <= totalPages; i++) {
        const span = document.createElement("span");
        span.textContent = i;

        if (i === pageActuelle) {
            span.classList.add("active");
        }

        span.onclick = () => {
            pageActuelle = i;
            afficherDemandesParDate(dateCourante);
        };

        pagination.appendChild(span);
    }

    // ===== Bouton Suivant =====
    const btnNext = document.createElement("button");
    btnNext.textContent = "Suivant";

    btnNext.onclick = () => {

        if (pageActuelle < totalPages) {
            // مازال فـ نفس النهار
            pageActuelle++;
            afficherDemandesParDate(dateCourante);
        } else {
            // سالات الصفحات → نمشيو لنهار التالي
            dateCourante = jourSuivant(dateCourante);
            pageActuelle = 1;
            afficherDemandesParDate(dateCourante);
        }
    };

    pagination.appendChild(btnNext);
}


// ===============================
// DATE +1
// ===============================
function jourSuivant(dateStr) {
    const date = new Date(dateStr);
    date.setDate(date.getDate() + 1);
    return date.toISOString().split("T")[0];
}

// ===============================
// DATE -1
// ===============================
function jourPrecedent(dateStr) {
    const date = new Date(dateStr);
    date.setDate(date.getDate() - 1);
    return date.toISOString().split("T")[0];
}


// ====================
// message
// ====================
function afficherMessage(text, type) {
    const message = document.getElementById("message");
    message.textContent = text;
    message.className = `message ${type}`;
    message.style.display = "block";

    setTimeout(() => {
        message.style.display = "none";
    }, 2500);
}
