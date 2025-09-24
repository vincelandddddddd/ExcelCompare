document.getElementById('compare-btn').addEventListener('click', () => {
    const file1 = document.getElementById('file1').files[0];
    const file2 = document.getElementById('file2').files[0];

    if (!file1 || !file2) {
        alert("Please select both files.");
        return;
    }

    Promise.all([readFile(file1), readFile(file2)])
        .then(([data1, data2]) => {
            const jsonData1 = xlsxToJs(data1);
            const jsonData2 = xlsxToJs(data2);
            const results = compareData(jsonData1, jsonData2);
            displayResults(results);
        })
        .catch(error => {
            console.error(error);
            alert("Error reading or parsing files.");
        });
});

function readFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            resolve(event.target.result);
        };
        reader.onerror = reject;
        reader.readAsArrayBuffer(file);
    });
}

function xlsxToJs(data) {
    const workbook = XLSX.read(data, { type: 'array' });
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    return XLSX.utils.sheet_to_json(worksheet, { header: 1 });
}

function compareData(data1, data2) {
    if (!data1.length || !data2.length) {
        alert("One or both of the files are empty.");
        return { headers: [], rows: [] };
    }

    const headers1 = data1[0];
    const headers2 = data2[0];

    if (JSON.stringify(headers1) !== JSON.stringify(headers2)) {
        alert("The headers of the two files are different. Comparison is not possible.");
        return { headers: [], rows: [] };
    }

    const results = {
        headers: headers1,
        rows: []
    };

    const map2 = new Map(data2.slice(1).map(row => [row[0], row]));

    // Compare data1 with data2
    for (let i = 1; i < data1.length; i++) {
        const row1 = data1[i];
        const key = row1[0];
        const row2 = map2.get(key);

        if (row2) {
            // Record exists in both files, compare fields
            let isDifferent = false;
            const resultRow = {
                key: key,
                values: [],
                status: 'same'
            };

            for (let j = 0; j < row1.length; j++) {
                if (String(row1[j]) !== String(row2[j])) {
                    isDifferent = true;
                    resultRow.values.push({ value: `${row1[j]} -> ${row2[j]}`, class: 'different' });
                } else {
                    resultRow.values.push({ value: row1[j], class: '' });
                }
            }

            if (isDifferent) {
                resultRow.status = 'different';
            }
            results.rows.push(resultRow);
            map2.delete(key); // Remove from map to find missing records from file2
        } else {
            // Record is missing in file2
            results.rows.push({ key: key, values: row1.map(val => ({value: val, class: ''})), status: 'missing-in-file2' });
        }
    }

    // Records remaining in map2 are missing in file1
    for (const [key, row2] of map2.entries()) {
        results.rows.push({ key: key, values: row2.map(val => ({value: val, class: ''})), status: 'missing-in-file1' });
    }

    return results;
}

function displayResults(results) {
    const resultsDiv = document.getElementById('results');
    resultsDiv.innerHTML = '';

    if (results.rows.length === 0) {
        resultsDiv.innerHTML = '<p>No data to display or no differences found.</p>';
        return;
    }

    const table = document.createElement('table');
    const thead = document.createElement('thead');
    const tbody = document.createElement('tbody');

    // Headers
    const headerRow = document.createElement('tr');
    const thStatus = document.createElement('th');
    thStatus.textContent = 'Status';
    headerRow.appendChild(thStatus);
    results.headers.forEach(header => {
        const th = document.createElement('th');
        th.textContent = header;
        headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);

    // Rows
    results.rows.sort((a, b) => String(a.key).localeCompare(String(b.key))).forEach(rowData => {
        const tr = document.createElement('tr');

        let statusText = '';
        if (rowData.status === 'missing-in-file1') {
            tr.className = 'missing';
            statusText = 'Missing in File 1';
        } else if (rowData.status === 'missing-in-file2') {
            tr.className = 'missing';
            statusText = 'Missing in File 2';
        } else if (rowData.status === 'different') {
            tr.className = 'different';
            statusText = 'Different';
        } else {
            statusText = 'Same';
        }

        const tdStatus = document.createElement('td');
        tdStatus.textContent = statusText;
        tr.appendChild(tdStatus);

        rowData.values.forEach(cellData => {
            const td = document.createElement('td');
            td.textContent = cellData.value;
            if (cellData.class) {
                td.className = cellData.class;
            }
            tr.appendChild(td);
        });
        tbody.appendChild(tr);
    });

    table.appendChild(thead);
    table.appendChild(tbody);
    resultsDiv.appendChild(table);
}
