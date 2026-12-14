"use strict";

const form = document.getElementById("interest-form");
const interest = document.getElementById("interest");
const volunteerRole = document.getElementById("volunteer-role");
const volunteerOptions = document.getElementById("volunteer-options");
const interestDetails = document.getElementById("interest-details");
const storageStatus = document.getElementById("storage-status");
const formStatus = document.getElementById("form-status");
const storageKey = "tcar-interest-preferences";

const interests = {
  volunteer: "Help our rescue through animal care, facilities, fostering, or clerical work.",
  foster: "Provide a temporary home for a pet while it waits for adoption.",
  adoption: "Learn more about the adoption process and finding your new pet."
};

const volunteerActivities = [
  { value: "animal-care", label: "Animal care" },
  { value: "facilities", label: "Facilities" },
  { value: "clerical", label: "Office / clerical" },
  { value: "fostering", label: "Fostering" },
  { value: "unsure", label: "Not sure yet" }
];

const validationRules = {
  name: function (value) {
    if (value === "") {
      return "Please enter your name.";
    }
    return "";
  },
  email: function (value) {
    if (!value) return "Please enter your email address.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || form.elements.email.validity.typeMismatch) {
      return "Please enter a valid email address, such as name@example.com.";
    }
    return "";
  },
  interest: function (value) {
    if (!Object.hasOwn(interests, value)) {
      return "Please choose a role that interests you.";
    }
    return "";
  },
  message: function (value) {
    if (!value) return "Please enter a short message.";
    if (value.length < 10) return "Please enter at least 10 characters.";
    return "";
  }
};

function addActivities() {
  for (let activity of volunteerActivities) {
    const option = document.createElement("option");
    option.value = activity.value;
    option.textContent = activity.label;
    volunteerRole.appendChild(option);
  }
}

function updateInterest() {
  const isVolunteer = interest.value === "volunteer";
  volunteerOptions.hidden = !isVolunteer;
  volunteerRole.disabled = !isVolunteer;
  if (Object.hasOwn(interests, interest.value)) {
    interestDetails.textContent = interests[interest.value];
  } else {
    interestDetails.textContent = "";
  }
}

function saveChoices() {
  const preferences = {
    interest: interest.value,
    volunteerRole: volunteerRole.value
  };
  try {
    localStorage.setItem(storageKey, JSON.stringify(preferences));
    storageStatus.textContent = "Your role preferences are remembered in this browser.";
  } catch (error) {
    storageStatus.textContent = "Your browser could not save your preferences, but you can still use the form.";
  }
}

function loadChoices() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved || typeof saved !== "object") return;

    if (Object.hasOwn(interests, saved.interest)) {
      interest.value = saved.interest;
    }
    for (let activity of volunteerActivities) {
      if (activity.value === saved.volunteerRole) {
        volunteerRole.value = saved.volunteerRole;
        break;
      }
    }
    if (interest.value || volunteerRole.value) {
      storageStatus.textContent = "Your previously saved role preferences have been restored.";
    }
  } catch (error) {
  }
}

function showError(field, message) {
  document.getElementById(field.id + "-error").textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
}

function validateField(field) {
  const message = validationRules[field.id](field.value.trim());
  showError(field, message);
  return message === "";
}

function validateForm() {
  const invalidFields = [];
  for (let id of Object.keys(validationRules)) {
    const field = document.getElementById(id);
    if (!validateField(field)) {
      invalidFields.push(field);
    }
  }
  return invalidFields;
}

function showStatus(message, type) {
  formStatus.textContent = message;
  formStatus.className = type;
}

function fieldChanged(event) {
  const field = event.target;
  if (!field.matches("input, select, textarea")) return;
  showStatus("", "");

  if (field === interest || field === volunteerRole) {
    updateInterest();
    saveChoices();
  }

  if (Object.hasOwn(validationRules, field.id) && field.hasAttribute("aria-invalid")) {
    validateField(field);
  }
}

function submitForm(event) {
  event.preventDefault();
  const invalidFields = validateForm();

  if (invalidFields.length > 0) {
    showStatus("Please correct the highlighted fields and try again.", "error");
    invalidFields[0].focus();
    return;
  }

  saveChoices();
  const selectedInterest = interest.options[interest.selectedIndex].textContent;
  const selectedActivity = volunteerRole.options[volunteerRole.selectedIndex].textContent;
  let activity = "";
  if (interest.value === "volunteer" && volunteerRole.value) {
    activity = " (" + selectedActivity + ")";
  }

  showStatus("Thank you for your interest in " + selectedInterest + activity +
    "! Your form passed validation. This is a demonstration; no information was sent to the rescue.", "success");
}

function startForm() {
  addActivities();
  loadChoices();
  updateInterest();

  form.noValidate = true;
  form.addEventListener("input", function (event) {
    if (event.target.tagName !== "SELECT") fieldChanged(event);
  });
  form.addEventListener("change", function (event) {
    if (event.target.tagName === "SELECT") fieldChanged(event);
  });
  form.addEventListener("submit", submitForm);
}

startForm();
