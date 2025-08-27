(function() {
  const form = document.getElementById('controls');
  const countInput = document.getElementById('count');
  const nameMode = document.getElementById('nameMode');
  const results = document.getElementById('results');
  let users = [];

  function populate() {
    results.innerHTML = '';
    users.forEach(u => {
      const name = u && u.name ? (nameMode.value === 'first' ? u.name.first : u.name.last) : '';
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${name}</td><td>${u.gender || ''}</td><td>${u.email || ''}</td><td>${u.location?.country || ''}</td>`;
      results.appendChild(tr);
    });
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const count = Number(countInput.value);
    if (!Number.isInteger(count) || count < 0 || count > 1000) return;
    if (count === 0) { users = []; results.innerHTML = ''; return; }

    fetch(`https://randomuser.me/api/?results=${count}&inc=name,gender,email,location&noinfo=true`)
      .then(response => response.json())
      .then(data => {
        users = data.results || [];
        populate();
      })
      .catch(err => console.log(err));
  });

  nameMode.addEventListener('change', () => {
    if (users.length) populate();
  });
})();
