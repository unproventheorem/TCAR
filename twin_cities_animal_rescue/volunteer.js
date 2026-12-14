"use strict";

const form = document.getElementById("interest-form");
const interest = document.getElementById("interest");
const volunteerRole = document.getElementById("volunteer-role");
const volunteerOptions = document.getElementById("volunteer-options");
const interestDetails = document.getElementById("interest-details");
const storageStatus = document.getElementById("storage-status");
const formStatus = document.getElementById("form-status");
const storageKey = "tcar-interest-preferences";

// Descriptions and activities are based on the site's existing services.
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

// Each field has its own validation rule and error message.
const validationRules = {
  name: function (value) {
    return value ? "" : "Please enter your name.";
  },
  email: function (value) {
    if (!value) return "Please enter your email address.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || form.elements.email.validity.typeMismatch) {
      return "Please enter a valid email address, such as name@example.com.";
    }
    return "";
  },
  interest: function (value) {
    return Object.hasOwn(interests, value) ? "" : "Please choose a role that interests you.";
  },
  message: function (value) {
    if (!value) return "Please enter a short message.";
    if (value.length < 10) return "Please enter at least 10 characters.";
    return "";
  }
};

function populateVolunteerActivities() {
  volunteerActivities.forEach(function (activity) {
    const option = document.createElement("option");
    option.value = activity.value;
    option.textContent = activity.label;
    volunteerRole.appendChild(option);
  });
}

// Show the volunteer-specific field only when it is relevant.
function updateInterestDetails() {
  const isVolunteer = interest.value === "volunteer";
  volunteerOptions.hidden = !isVolunteer;
  volunteerRole.disabled = !isVolunteer;
  interestDetails.textContent = Object.hasOwn(interests, interest.value)
    ? interests[interest.value] : "";
}

// Save preferences only, not names, email addresses, or messages.
function savePreferences() {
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

function loadPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved || typeof saved !== "object") return;

    if (Object.hasOwn(interests, saved.interest)) {
      interest.value = saved.interest;
    }
    if (volunteerActivities.some(function (activity) {
      return activity.value === saved.volunteerRole;
    })) {
      volunteerRole.value = saved.volunteerRole;
    }
    if (interest.value || volunteerRole.value) {
      storageStatus.textContent = "Your previously saved role preferences have been restored.";
    }
  } catch (error) {
    // Unavailable storage or an invalid saved record should not stop the form.
  }
}

function showFieldError(field, message) {
  document.getElementById(field.id + "-error").textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
}

function validateField(field) {
  const message = validationRules[field.id](field.value.trim());
  showFieldError(field, message);
  return message === "";
}

function validateForm() {
  const invalidFields = [];
  Object.keys(validationRules).forEach(function (id) {
    const field = document.getElementById(id);
    if (!validateField(field)) invalidFields.push(field);
  });
  return invalidFields;
}

function showFormStatus(message, type) {
  formStatus.textContent = message;
  formStatus.className = type;
}

function handleFieldEdit(event) {
  const field = event.target;
  if (!field.matches("input, select, textarea")) return;
  showFormStatus("", "");

  if (field === interest || field === volunteerRole) {
    updateInterestDetails();
    savePreferences();
  }

  // Recheck a field as the user corrects an error, without clearing other input.
  if (Object.hasOwn(validationRules, field.id) && field.hasAttribute("aria-invalid")) {
    validateField(field);
  }
}

function handleSubmit(event) {
  // This static website has no server endpoint to receive submissions.
  event.preventDefault();
  const invalidFields = validateForm();

  if (invalidFields.length > 0) {
    showFormStatus("Please correct the highlighted fields and try again.", "error");
    invalidFields[0].focus();
    return;
  }

  savePreferences();
  const selectedInterest = interest.options[interest.selectedIndex].textContent;
  const selectedActivity = volunteerRole.options[volunteerRole.selectedIndex].textContent;
  const activity = interest.value === "volunteer" && volunteerRole.value
    ? " (" + selectedActivity + ")" : "";

  showFormStatus("Thank you for your interest in " + selectedInterest + activity +
    "! Your form passed validation. This is a demonstration; no information was sent to the rescue.", "success");
}

function initializeForm() {
  populateVolunteerActivities();
  loadPreferences();
  updateInterestDetails();

  // Use inline JavaScript validation instead of browser pop-up messages.
  // The original required fields still work when JavaScript is disabled.
  form.noValidate = true;
  form.addEventListener("input", function (event) {
    if (event.target.tagName !== "SELECT") handleFieldEdit(event);
  });
  form.addEventListener("change", function (event) {
    if (event.target.tagName === "SELECT") handleFieldEdit(event);
  });
  form.addEventListener("submit", handleSubmit);
}

initializeForm();
