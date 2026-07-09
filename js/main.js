// ------- Global Variables ------- //
var fullNameInput = document.getElementById("fullName");
var phoneNumberInput = document.getElementById("phoneNumber");
var emailAddressInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var isFavorite = document.getElementById("isFavorite");
var isEmergency = document.getElementById("isEmergency");
var saveContactBtn = document.getElementById("saveContactBtn");
var updateContactBtn = document.getElementById("updateContactBtn");
var searchInput = document.getElementById("searchInput");
var contactsData = JSON.parse(localStorage.getItem("contacts")) || [];
var updatedIndex = null;

contactsData = contactsData.map((contact) => ({
  fullName: contact.fullName || "",
  phone: contact.phone || "",
  email: contact.email || "",
  address: contact.address || "",
  group: contact.group || "",
  notes: contact.notes || "",
  isFavorite: Boolean(contact.isFavorite || contact.isFavourite || contact.isFav),
  isEmergency: Boolean(contact.isEmergency),
}));
saveContacts();

// -------- Events -------- //
saveContactBtn.addEventListener("click", addNewContact);
updateContactBtn.addEventListener("click", updateContact);
searchInput.addEventListener("input", searchContacts);

// ------- Functions -------- //
function addNewContact() {
  if (!fullNameInput.value.trim() || !phoneNumberInput.value.trim()) {
    Swal.fire({
      title: "Missing Data",
      text: "Please enter full name and phone number.",
      icon: "warning",
      timer: 1500,
      showConfirmButton: false,
    });
    return;
  }

  var newContact = getContactFromForm();
  contactsData.push(newContact);
  saveContacts();
  displayContacts();
  clearData();
  hideModel();

  Swal.fire({
    title: "Contact Added Successfully",
    text: `${newContact.fullName} added to the list`,
    icon: "success",
    timer: 1000,
    showConfirmButton: false,
  });
}

function getContactFromForm() {
  return {
    fullName: fullNameInput.value.trim(),
    phone: phoneNumberInput.value.trim(),
    email: emailAddressInput.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value,
    notes: notesInput.value.trim(),
    isFavorite: isFavorite.checked,
    isEmergency: isEmergency.checked,
  };
}

function saveContacts() {
  localStorage.setItem("contacts", JSON.stringify(contactsData));
}

// ------ Clear Data Function -----//
function clearData() {
  fullNameInput.value = "";
  phoneNumberInput.value = "";
  emailAddressInput.value = "";
  addressInput.value = "";
  groupInput.value = "";
  notesInput.value = "";
  isFavorite.checked = false;
  isEmergency.checked = false;
  updatedIndex = null;

  document.getElementById("contactModalLabel").innerHTML = "Add New Contact";
  saveContactBtn.classList.remove("d-none");
  saveContactBtn.classList.add("d-flex");
  updateContactBtn.classList.remove("d-flex");
  updateContactBtn.classList.add("d-none");
}

// Hide Modal Function
function hideModel() {
  var myModel = document.getElementById("contactModal");
  var instance = bootstrap.Modal.getInstance(myModel);

  if (instance) {
    instance.hide();
  }
}

function showModel() {
  clearData();
  var myModel = document.getElementById("contactModal");
  var instance = bootstrap.Modal.getOrCreateInstance(myModel);
  instance.show();
}

// Display Contacts Function
function displayContacts(list = contactsData) {
  var allContacts = "";
  var favContacts = "";
  var emergContacts = "";
  var favCount = 0;
  var emergCount = 0;

  for (var i = 0; i < contactsData.length; i++) {
    if (contactsData[i].isFavorite) {
      favCount++;
      favContacts += getSidebarContact(contactsData[i], "favorites-call");
    }

    if (contactsData[i].isEmergency) {
      emergCount++;
      emergContacts += getSidebarContact(contactsData[i], "emergency-call");
    }
  }

  for (var j = 0; j < list.length; j++) {
    var originalIndex = contactsData.indexOf(list[j]);
    allContacts += getContactCard(list[j], originalIndex);
  }

  document.getElementById("rowData").innerHTML =
    allContacts || `<p class="alert alert-danger text-center">No contacts found</p>`;
  document.getElementById("contactsCount").innerHTML = contactsData.length;
  document.getElementById("totalContacts").innerHTML = contactsData.length;
  document.getElementById("favoritesCount").innerHTML = favCount;
  document.getElementById("emergencyCount").innerHTML = emergCount;
  document.getElementById("favoritesList").innerHTML =
    favContacts ||
    `<p class="alert alert-danger text-center">No favorite contacts found</p>`;
  document.getElementById("emergencyList").innerHTML =
    emergContacts ||
    `<p class="alert alert-danger text-center">No emergency contacts found</p>`;
}

function getContactCard(contact, index) {
  var avatar = generateAvatar(contact.fullName);
  var groupClass = (contact.group || "other").toLowerCase();

  return `
    <div class="col-md-6">
      <div class="contact-card">
        <div class="contact-header">
          <div class="contact-avatar ${contact.isEmergency ? "emergency" : ""} ${contact.isFavorite ? "favorite" : ""}" style="background: ${avatar.color}">
            ${avatar.name}
          </div>
          <div class="contact-info">
            <h4>${contact.fullName}</h4>
          </div>
        </div>
        <div class="contact-details">
          <div class="contact-detail phone">
            <i class="fas fa-phone"></i>
            <span>${contact.phone}</span>
          </div>
          <div class="contact-detail email">
            <i class="fas fa-envelope"></i>
            <span>${contact.email || "No email"}</span>
          </div>
          <div class="contact-detail address">
            <i class="fas fa-map-marker-alt"></i>
            <span>${contact.address || "No address"}</span>
          </div>
        </div>
        <div class="contact-tags">
          <span class="tag ${groupClass}">${contact.group || "Other"}</span>
          <span class="tag emergency ${contact.isEmergency ? "d-inline-flex" : "d-none"}">
            <i class="fas fa-heartbeat"></i> Emergency
          </span>
        </div>
        <div class="contact-actions">
          <a href="tel:${contact.phone}" class="contact-action text-decoration-none call" title="Call">
            <i class="fas fa-phone"></i>
          </a>
          <a href="mailto:${contact.email}" class="contact-action text-decoration-none email" title="Email">
            <i class="fas fa-envelope"></i>
          </a>
          <button class="contact-action favorite ${contact.isFavorite ? "active" : ""}" title="Favorite" onclick="toggleContactFav(${index})">
            <i class="${contact.isFavorite ? "fas" : "far"} fa-star"></i>
          </button>
          <button class="contact-action emergency ${contact.isEmergency ? "active" : ""}" title="Emergency" onclick="toggleContactEmergency(${index})">
            <i class="${contact.isEmergency ? "fas" : "far"} fa-heart"></i>
          </button>
          <button class="contact-action edit" onclick="setUpdateContactData(${index})" title="Edit">
            <i class="fas fa-edit"></i>
          </button>
          <button class="contact-action delete" onclick="deleteContact(${index})" title="Delete">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    </div>
  `;
}

function getSidebarContact(contact, callClass) {
  var avatar = generateAvatar(contact.fullName);

  return `
    <div class="sidebar-contact-card">
      <div class="sidebar-contact-avatar" style="background: ${avatar.color}">
        ${avatar.name}
      </div>
      <div class="sidebar-contact-info">
        <h5>${contact.fullName}</h5>
        <p>${contact.phone}</p>
      </div>
      <a href="tel:${contact.phone}" class="sidebar-call-btn text-decoration-none ${callClass}">
        <i class="fas fa-phone"></i>
      </a>
    </div>
  `;
}

function generateAvatar(fullName) {
  var cleanName = fullName.trim();

  return {
    color: randomColor(cleanName),
    name: cleanName
      .split(" ")
      .filter(Boolean)
      .map((word) => word[0])
      .slice(0, 2)
      .join("")
      .toUpperCase(),
  };
}

function randomColor(fullName) {
  var colors = [
    "#6366f1",
    "#3b82f6",
    "#f97316",
    "#ef4444",
    "#ec4899",
    "#eab308",
    "#10b981",
  ];

  return colors[fullName.length % colors.length];
}

// Delete Function
function deleteContact(index) {
  Swal.fire({
    title: "Are you sure?",
    text: `${contactsData[index].fullName} will be deleted.`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      contactsData.splice(index, 1);
      saveContacts();
      searchContacts();

      Swal.fire({
        title: "Deleted!",
        text: "Contact has been deleted.",
        icon: "success",
        timer: 1200,
        showConfirmButton: false,
      });
    }
  });
}

// Update Function
function setUpdateContactData(index) {
  fullNameInput.value = contactsData[index].fullName;
  emailAddressInput.value = contactsData[index].email;
  phoneNumberInput.value = contactsData[index].phone;
  addressInput.value = contactsData[index].address;
  groupInput.value = contactsData[index].group;
  notesInput.value = contactsData[index].notes;
  isFavorite.checked = contactsData[index].isFavorite;
  isEmergency.checked = contactsData[index].isEmergency;

  document.getElementById("contactModalLabel").innerHTML = "Edit Contact";
  saveContactBtn.classList.remove("d-flex");
  saveContactBtn.classList.add("d-none");
  updateContactBtn.classList.remove("d-none");
  updateContactBtn.classList.add("d-flex");

  updatedIndex = index;
  bootstrap.Modal.getOrCreateInstance(document.getElementById("contactModal")).show();
}

function updateContact() {
  if (updatedIndex === null) {
    return;
  }

  var newContact = getContactFromForm();
  contactsData.splice(updatedIndex, 1, newContact);
  saveContacts();
  searchContacts();
  hideModel();
  clearData();

  Swal.fire({
    title: "Contact Updated Successfully!",
    text: `${newContact.fullName} updated successfully!`,
    icon: "success",
    timer: 1000,
    showConfirmButton: false,
  });
}

function toggleContactFav(index) {
  contactsData[index].isFavorite = !contactsData[index].isFavorite;
  saveContacts();
  searchContacts();
}

function toggleContactEmergency(index) {
  contactsData[index].isEmergency = !contactsData[index].isEmergency;
  saveContacts();
  searchContacts();
}

// Search Function
function searchContacts() {
  var searchTerm = searchInput.value.trim().toLowerCase();

  if (searchTerm === "") {
    displayContacts();
    return;
  }

  var filteredContacts = contactsData.filter((contact) => {
    return (
      contact.fullName.toLowerCase().includes(searchTerm) ||
      contact.email.toLowerCase().includes(searchTerm) ||
      contact.phone.toLowerCase().includes(searchTerm)
    );
  });

  displayContacts(filteredContacts);
}

displayContacts();
