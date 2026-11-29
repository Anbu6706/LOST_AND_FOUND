/**
 * Shared campus location options for every page.
 *
 * This is a classic (non-module) script loaded before the page modules so that
 * selects are populated before browse.js / dashboard.js read or set their values.
 * Edit this one file to add, rename, or remove a campus location everywhere.
 */
(function () {
  'use strict';

  const CAMPUS_LOCATIONS = [
    {
      group: 'Admin Block 1 (AB1)',
      places: [
        'Whole AB1',
        'AB1 Back Area (Chairs)',
        'AB1-101',
        'AB1-102',
        'AB1-103',
        'AB1-104',
        'AB1-201',
        'AB1-CS Lab',
        'AB1-Library',
        'AB1 Moot Court Room'
      ]
    },
    {
      group: 'Admin Block 2 (AB2)',
      places: [
        'Whole AB2',
        'AB2-201',
        'AB2-202',
        'AB2-203',
        'AB2-204',
        'AB2-205',
        'AB2-206',
        'AB2-208',
        'AB2-209',
        'AB2-210',
        'AB2 Drone Lab',
        'AB2 Other Area'
      ]
    },
    {
      group: 'Other Campus Areas',
      places: [
        'Ground',
        'Temple',
        'Other'
      ]
    }
  ];

  // Selects to fill, with the first (placeholder) option for each.
  const TARGETS = [
    { id: 'location', placeholder: ['', '-- Select Location --'] },
    { id: 'locationFilter', placeholder: ['', 'All Locations'] },
    { id: 'editLocation', placeholder: ['', '-- Select Location --'] }
  ];

  function populateLocationSelects() {
    TARGETS.forEach(({ id, placeholder }) => {
      const select = document.getElementById(id);
      if (!select) return;

      select.innerHTML = '';

      if (placeholder) {
        const option = document.createElement('option');
        option.value = placeholder[0];
        option.textContent = placeholder[1];
        select.appendChild(option);
      }

      CAMPUS_LOCATIONS.forEach(({ group, places }) => {
        const optgroup = document.createElement('optgroup');
        optgroup.label = group;

        places.forEach((place) => {
          const option = document.createElement('option');
          option.value = place;
          option.textContent = place;
          optgroup.appendChild(option);
        });

        select.appendChild(optgroup);
      });
    });
  }

  populateLocationSelects();

  // Expose the list for any page that needs it (e.g. future filters or validation).
  window.CAMPUS_LOCATIONS = CAMPUS_LOCATIONS;
})();
