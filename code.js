const fs = require("fs");
const path = require("path");

function parseBigInt(value, base) {
    let result = 0n;
    const b = BigInt(base);

    for (const char of value.toLowerCase()) {
        let digit;
        if (char >= "0" && char <= "9") {
            digit = BigInt(char.charCodeAt(0) - 48);
        } else {
            digit = BigInt(char.charCodeAt(0) - 87);
        }
        result = result * b + digit;
    }
    return result;
}


function multiplyRational(a, b) {
    return { num: a.num * b.num, den: a.den * b.den };
}

function addRational(a, b) {
    return {
        num: a.num * b.den + b.num * a.den,
        den: a.den * b.den
    };
}

function gcd(a, b) {
    while (b !== 0n) {
        [a, b] = [b, a % b];
    }
    return a;
}

function abs(x) {
    return x < 0n ? -x : x;
}

function simplify(r) {
    if (r.den < 0n) {
        r.num = -r.num;
        r.den = -r.den;
    }

    const g = gcd(abs(r.num), abs(r.den));
    return {
        num: r.num / g,
        den: r.den / g
    };
}


function solveConstantTerm(jsonData) {
    const k = jsonData.keys.k;

    const xs = Object.keys(jsonData)
        .filter(k => k !== "keys")
        .map(k => BigInt(k))
        .sort((a, b) => (a < b ? -1 : 1))
        .slice(0, k);

    const points = xs.map(x => {
        const entry = jsonData[x.toString()];
        return {
            x,
            y: parseBigInt(entry.value, Number(entry.base))
        };
    });

    let result = { num: 0n, den: 1n };

    for (let i = 0; i < k; i++) {
        let term = { num: points[i].y, den: 1n };

        for (let j = 0; j < k; j++) {
            if (i !== j) {
                term = simplify(multiplyRational(term, {
                    num: -points[j].x,
                    den: points[i].x - points[j].x
                }));
            }
        }

        result = simplify(addRational(result, term));
    }

    return simplify(result);
}


const inputDir = "./testcases";
const files = fs.readdirSync(inputDir).filter(f => f.endsWith(".json"));

files.forEach(file => {
    const filePath = path.join(inputDir, file);
    const data = JSON.parse(fs.readFileSync(filePath, "utf8"));

    const result = solveConstantTerm(data);

    console.log(`\nFile: ${file}`);
    if (result.den === 1n) {
        console.log(`Constant term: ${result.num}`);
    } else {
        console.log(`Constant term: ${result.num}/${result.den}`);
    }
});
