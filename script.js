// ===============================
// RÉCUPÉRATION DES ÉLÉMENTS HTML
// ===============================
const form = document.getElementById("demandeForm");
const tableBody = document.getElementById("tableBody");
const dateAffichee = document.getElementById("dateAffichee");

// ===============================
// VARIABLES DE PAGINATION
// ===============================
const demandesParPage = 5;   
let pageActuelle = 1;       
let dateCourante = "";     

// Tableau
let demandes = [];

// localstrorage
const dataStockee = localStorage.getItem("demandes");               //localstorage 3amra bdekchi li mkhzen w getItem kat9ra data
                                                                    //dataStokee haza data 3la chkel string daba hik hakak kit9ra 

if (dataStockee) {
    demandes = JSON.parse(dataStockee);                             //kat7ewel string l objet/array
}

function sauvegarderDemandes() {
    localStorage.setItem("demandes", JSON.stringify(demandes));     //kanakhd demandes li 3ndi f tableau kanredhom tani l string b JSON.stringify
                                                                    // setItem kihewel string l localStorage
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
    e.preventDefault(); 

    
    const nom = document.getElementById("nom").value;
    const prenom = document.getElementById("prenom").value;
    const tel = document.getElementById("tel").value;
    const email = document.getElementById("email").value;
    const motif = document.getElementById("motif").value;
    const date = document.getElementById("date").value;
    const heure = document.getElementById("heure").value;

    
    const demandesDuJour = demandes.filter(d => d.date === date);

   
    if (demandesDuJour.length >= 20) {
        alert("Nombre maximum de patients atteint pour cette date");
        return;
    }

    
    const demande = {
        id: Date.now(), 
        nom,
        prenom,
        tel,
        email,
        motif,
        date,
        heure
    };

    
    demandes.push(demande);

    afficherMessage("Demande ajoutée avec succès", "success");
    sauvegarderDemandes();

    //ndir date jdida w trj3 l page 1
    dateCourante = date;
    pageActuelle = 1;

    //t afficha les demandes diyal dik date
    afficherDemandesParDate(dateCourante);

    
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

    
    tableBody.innerHTML = "";

    const demandesDuJour = demandes.filter(d => d.date === dateSelectionnee);

    
    const debut = (pageActuelle - 1) * demandesParPage;
    const fin = debut + demandesParPage;

    
    const demandesAPresenter = demandesDuJour.slice(debut, fin);

    demandesAPresenter.forEach((demande) => {

        const tr = document.createElement("tr");     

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

    dateAffichee.textContent = dateSelectionnee;

    
    genererPagination(demandesDuJour.length);
}


// ===============================
// GÉNÉRATION DE LA PAGINATION
// ===============================
function genererPagination(totalDemandes) {

    const pagination = document.querySelector(".pagination");
    pagination.innerHTML = "";

    const totalPages = Math.ceil(totalDemandes / demandesParPage);

    // ===== Bouton Précédent =====
    const btnPrev = document.createElement("button");
    btnPrev.textContent = "Précédent";

    btnPrev.onclick = () => {

        if (pageActuelle > 1) {
            pageActuelle--;
            afficherDemandesParDate(dateCourante);
        } else {
            // ila kont f page 1 kanrj3 l akhir page f date li 9bl 
            dateCourante = jourPrecedent(dateCourante);

            const demandesDuJour = demandes.filter(d => d.date === dateCourante);
            const totalPagesJour = Math.ceil(demandesDuJour.length / demandesParPage) || 1;

            pageActuelle = totalPagesJour;                                               //page l7aliya hiya akhir whda f la date précedente
            afficherDemandesParDate(dateCourante);                                      //bach n3awd n afficher tableau mli nmhi meno sur place machi hta ndir refresh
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
            pageActuelle++;
            afficherDemandesParDate(dateCourante);
        } else {
            dateCourante = jourSuivant(dateCourante);
            pageActuelle = 1;
            afficherDemandesParDate(dateCourante);
        }
    };

    pagination.appendChild(btnNext);
}


// ===============================
// DATE +
// ===============================
function jourSuivant(dateStr) {
    const date = new Date(dateStr);
    date.setDate(date.getDate() + 1);
    return date.toISOString().split("T")[0];
}

// ===============================
// DATE -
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
