// Generated from app/statistics-engine.cts by npm run compile.
"use strict";
// Small, dependency-free calculation core. The UI requires explicit variable
// mappings and method confirmation before calling these functions.
function finiteValues(values) {
    return values
        .filter((v) => v !== null && v !== undefined && String(v).trim() !== '')
        .map(Number)
        .filter(Number.isFinite);
}
function logGamma(z) {
    const p = [
        676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278019572,
        -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7,
    ];
    if (z < 0.5)
        return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - logGamma(1 - z);
    z -= 1;
    let x = 0.9999999999998099;
    for (let i = 0; i < p.length; i++)
        x += p[i] / (z + i + 1);
    const t = z + p.length - 0.5;
    return 0.9189385332046727 + (z + 0.5) * Math.log(t) - t + Math.log(x);
}
function betaFraction(a, b, x) {
    const max = 250, eps = 3e-14, fp = 1e-300, qab = a + b, qap = a + 1, qam = a - 1;
    let c = 1, d = 1 - (qab * x) / qap;
    if (Math.abs(d) < fp)
        d = fp;
    d = 1 / d;
    let h = d;
    for (let m = 1; m <= max; m++) {
        const m2 = 2 * m;
        let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
        d = 1 + aa * d;
        if (Math.abs(d) < fp)
            d = fp;
        c = 1 + aa / c;
        if (Math.abs(c) < fp)
            c = fp;
        d = 1 / d;
        h *= d * c;
        aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
        d = 1 + aa * d;
        if (Math.abs(d) < fp)
            d = fp;
        c = 1 + aa / c;
        if (Math.abs(c) < fp)
            c = fp;
        d = 1 / d;
        const delta = d * c;
        h *= delta;
        if (Math.abs(delta - 1) < eps)
            break;
    }
    return h;
}
function regularizedBeta(x, a, b) {
    if (x <= 0)
        return 0;
    if (x >= 1)
        return 1;
    const bt = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log1p(-x));
    return x < (a + 1) / (a + b + 2)
        ? (bt * betaFraction(a, b, x)) / a
        : 1 - (bt * betaFraction(b, a, 1 - x)) / b;
}
function twoTailedTP(t, df) {
    if (!(df > 0) || !Number.isFinite(t))
        return null;
    const x = df / (df + t * t);
    return Math.max(0, Math.min(1, regularizedBeta(x, df / 2, 0.5)));
}
function tCritical(df, alpha = 0.05) {
    let lo = 0, hi = 100;
    for (let i = 0; i < 90; i++) {
        const mid = (lo + hi) / 2;
        if (twoTailedTP(mid, df) > alpha)
            lo = mid;
        else
            hi = mid;
    }
    return (lo + hi) / 2;
}
function quantile(sorted, p) {
    if (!sorted.length)
        return null;
    const pos = (sorted.length - 1) * p, lo = Math.floor(pos), hi = Math.ceil(pos);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}
function meanSd(values) {
    const x = finiteValues(values);
    if (!x.length)
        return null;
    const mean = x.reduce((s, v) => s + v, 0) / x.length, ss = x.reduce((s, v) => s + (v - mean) ** 2, 0), sd = x.length > 1 ? Math.sqrt(ss / (x.length - 1)) : null;
    return {
        n: x.length,
        mean,
        sd,
        min: Math.min(...x),
        max: Math.max(...x),
        median: quantile(x.slice().sort((a, b) => a - b), 0.5),
        q1: quantile(x.slice().sort((a, b) => a - b), 0.25),
        q3: quantile(x.slice().sort((a, b) => a - b), 0.75),
    };
}
function pearson(xValues, yValues) {
    if (xValues.length !== yValues.length)
        throw Error('אורכי המשתנים אינם תואמים');
    const pairs = xValues
        .map((x, i) => [Number(x), Number(yValues[i])])
        .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
    const n = pairs.length;
    if (n < 4)
        throw Error('נדרשות לפחות ארבע תצפיות שלמות');
    const mx = pairs.reduce((s, p) => s + p[0], 0) / n, my = pairs.reduce((s, p) => s + p[1], 0) / n, sx = pairs.reduce((s, p) => s + (p[0] - mx) ** 2, 0), sy = pairs.reduce((s, p) => s + (p[1] - my) ** 2, 0);
    if (!sx || !sy)
        throw Error('לא ניתן לחשב קשר כאשר לאחד המשתנים אין שונות');
    const r = pairs.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / Math.sqrt(sx * sy), df = n - 2, t = Math.abs(r) === 1 ? null : r * Math.sqrt(df / (1 - r * r)), p = Math.abs(r) === 1 ? 0 : twoTailedTP(t, df), safe = Math.max(-0.999999999999, Math.min(0.999999999999, r)), z = Math.atanh(safe), se = 1 / Math.sqrt(n - 3), ci = [Math.tanh(z - 1.959963984540054 * se), Math.tanh(z + 1.959963984540054 * se)];
    return {
        n,
        r,
        df,
        t,
        p,
        ci,
        statistic: 'r',
        pMethod: 't exact under the usual bivariate-normal null assumptions',
        completePairs: n,
    };
}
function ranks(values) {
    const order = values.map((v, i) => ({ v: Number(v), i })).sort((a, b) => a.v - b.v), out = Array(values.length);
    let tieTerm = 0;
    for (let i = 0; i < order.length;) {
        let j = i + 1;
        while (j < order.length && order[j].v === order[i].v)
            j++;
        const rank = (i + 1 + j) / 2;
        for (let k = i; k < j; k++)
            out[order[k].i] = rank;
        const t = j - i;
        tieTerm += t * t * t - t;
        i = j;
    }
    return { values: out, tieTerm };
}
function spearman(xValues, yValues) {
    if (xValues.length !== yValues.length)
        throw Error('אורכי המשתנים אינם תואמים');
    const pairs = xValues
        .map((x, i) => [Number(x), Number(yValues[i])])
        .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
    const n = pairs.length;
    if (n < 4)
        throw Error('נדרשות לפחות ארבע תצפיות שלמות');
    const rx = ranks(pairs.map((p) => p[0])).values, ry = ranks(pairs.map((p) => p[1])).values;
    const out = pearson(rx, ry);
    return {
        ...out,
        statistic: 'rho',
        rho: out.r,
        r: undefined,
        ci: null,
        pMethod: 't approximation for Spearman ranks; report as approximate',
        completePairs: n,
    };
}
function welch(group1Values, group2Values, alpha = 0.05) {
    const a = meanSd(group1Values), b = meanSd(group2Values);
    if (!a || !b || a.n < 2 || b.n < 2)
        throw Error('נדרשות לפחות שתי תצפיות תקינות בכל קבוצה');
    if (a.sd === null || b.sd === null)
        throw Error('לא ניתן לחשב שונות באחת הקבוצות');
    const va = (a.sd * a.sd) / a.n, vb = (b.sd * b.sd) / b.n, se = Math.sqrt(va + vb);
    if (!se)
        throw Error('אין שונות בתוך הקבוצות');
    const df = (va + vb) ** 2 / ((va * va) / (a.n - 1) + (vb * vb) / (b.n - 1)), difference = b.mean - a.mean, t = difference / se, p = twoTailedTP(t, df), crit = tCritical(df, alpha), pooled = Math.sqrt(((a.n - 1) * a.sd * a.sd + (b.n - 1) * b.sd * b.sd) / (a.n + b.n - 2)), d = pooled ? difference / pooled : null, j = 1 - 3 / (4 * (a.n + b.n) - 9);
    return {
        n1: a.n,
        n2: b.n,
        mean1: a.mean,
        mean2: b.mean,
        difference,
        se,
        df,
        t,
        p,
        ci: [difference - crit * se, difference + crit * se],
        cohensD: d,
        hedgesG: d === null ? null : d * j,
        statistic: 't',
        pMethod: 'Welch-Satterthwaite t reference distribution',
        completePairs: a.n + b.n,
    };
}
function erf(x) {
    const sign = x < 0 ? -1 : 1, a = Math.abs(x), t = 1 / (1 + 0.3275911 * a), y = 1 -
        ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
            t *
            Math.exp(-a * a);
    return sign * y;
}
function normalTwoTailedP(z) {
    return Math.max(0, Math.min(1, 1 - erf(Math.abs(z) / Math.SQRT2)));
}
function mannWhitney(group1Values, group2Values) {
    const a = finiteValues(group1Values), b = finiteValues(group2Values);
    if (a.length < 2 || b.length < 2)
        throw Error('נדרשות לפחות שתי תצפיות תקינות בכל קבוצה כדי לחשב U');
    const all = a.map((v) => ({ v, g: 0 })).concat(b.map((v) => ({ v, g: 1 }))), rankData = ranks(all.map((x) => x.v)), n1 = a.length, n2 = b.length, N = n1 + n2, U1 = all.reduce((s, x, i) => s + (x.g === 0 ? rankData.values[i] : 0), 0) - (n1 * (n1 + 1)) / 2, center = (n1 * n2) / 2, variance = ((n1 * n2) / 12) * (N + 1 - rankData.tieTerm / (N * (N - 1))), se = Math.sqrt(variance), z = se ? (Math.abs(U1 - center) - 0.5) / se : 0, p = se ? normalTwoTailedP(z) : 1, auc = U1 / (n1 * n2);
    return {
        n1,
        n2,
        U: U1,
        U2: n1 * n2 - U1,
        auc,
        cliffsDelta: 2 * auc - 1,
        z,
        pApprox: p,
        completePairs: N,
        tieCorrected: true,
        pMethod: 'normal approximation with tie and continuity correction; do not use p when either group has fewer than 10 complete cases',
    };
}
function oneWayAnova(groups) {
    const valid = (groups || [])
        .filter((g) => Array.isArray(g.values) && g.values.length >= 2)
        .map((g) => ({ name: String(g.name), values: finiteValues(g.values) }))
        .filter((g) => g.values.length >= 2);
    if (valid.length < 3)
        throw Error('ANOVA חד־כיוונית דורשת לפחות שלוש קבוצות, ולפחות שתי תצפיות תקינות בכל קבוצה');
    const N = valid.reduce((s, g) => s + g.values.length, 0), k = valid.length, grand = valid.reduce((s, g) => s + g.values.reduce((a, v) => a + v, 0), 0) / N, ssBetween = valid.reduce((s, g) => {
        const m = g.values.reduce((a, v) => a + v, 0) / g.values.length;
        return s + g.values.length * (m - grand) ** 2;
    }, 0), ssWithin = valid.reduce((s, g) => {
        const m = g.values.reduce((a, v) => a + v, 0) / g.values.length;
        return s + g.values.reduce((a, v) => a + (v - m) ** 2, 0);
    }, 0), dfBetween = k - 1, dfWithin = N - k, msBetween = ssBetween / dfBetween, msWithin = ssWithin / dfWithin;
    if (!(msWithin > 0))
        throw Error('לא ניתן לחשב ANOVA כאשר אין שונות בתוך הקבוצות');
    const F = msBetween / msWithin, x = (dfBetween * F) / (dfBetween * F + dfWithin), p = 1 - regularizedBeta(x, dfBetween / 2, dfWithin / 2), etaSquared = ssBetween / (ssBetween + ssWithin);
    return {
        k,
        N,
        dfBetween,
        dfWithin,
        ssBetween,
        ssWithin,
        msBetween,
        msWithin,
        F,
        p,
        etaSquared,
        groups: valid.map((g) => {
            const s = meanSd(g.values);
            return { name: g.name, n: s.n, mean: s.mean, sd: s.sd };
        }),
        completePairs: N,
        pMethod: 'F distribution under independent observations and homoscedastic normal errors',
    };
}
function gammaQ(a, x) {
    if (!(a > 0) || x < 0)
        return null;
    if (x === 0)
        return 1;
    const gln = logGamma(a), eps = 1e-14, fp = 1e-300;
    if (x < a + 1) {
        let sum = 1 / a, del = sum, ap = a;
        for (let n = 1; n < 1000; n++) {
            ap++;
            del *= x / ap;
            sum += del;
            if (Math.abs(del) < Math.abs(sum) * eps)
                break;
        }
        return Math.max(0, Math.min(1, 1 - sum * Math.exp(-x + a * Math.log(x) - gln)));
    }
    let b = x + 1 - a, c = 1 / fp, d = 1 / b, h = d;
    for (let i = 1; i < 1000; i++) {
        const an = -i * (i - a);
        b += 2;
        d = an * d + b;
        if (Math.abs(d) < fp)
            d = fp;
        c = b + an / c;
        if (Math.abs(c) < fp)
            c = fp;
        d = 1 / d;
        const delta = d * c;
        h *= delta;
        if (Math.abs(delta - 1) < eps)
            break;
    }
    return Math.max(0, Math.min(1, Math.exp(-x + a * Math.log(x) - gln) * h));
}
function chiSquare(table) {
    const rows = table.length, cols = table[0]?.length || 0;
    if (rows < 2 || cols < 2)
        throw Error('מבחן חי־בריבוע דורש לפחות שתי קטגוריות בכל משתנה');
    const rowTotals = table.map((r) => r.reduce((a, b) => a + b, 0)), colTotals = Array.from({ length: cols }, (_, j) => table.reduce((s, r) => s + r[j], 0)), N = rowTotals.reduce((a, b) => a + b, 0);
    if (!N)
        throw Error('אין תצפיות תקפות לטבלת השכיחויות');
    let statistic = 0;
    for (let i = 0; i < rows; i++)
        for (let j = 0; j < cols; j++) {
            const expected = (rowTotals[i] * colTotals[j]) / N;
            if (expected > 0)
                statistic += (table[i][j] - expected) ** 2 / expected;
        }
    const df = (rows - 1) * (cols - 1);
    return {
        statistic,
        df,
        p: gammaQ(df / 2, statistic / 2),
        n: N,
        rows,
        cols,
        expected: table.map((r, i) => r.map((_, j) => (rowTotals[i] * colTotals[j]) / N)),
        pMethod: 'Pearson chi-square asymptotic approximation; inspect expected cell counts',
    };
}
function linearRegression(xValues, yValues) {
    if (xValues.length !== yValues.length)
        throw Error('אורכי המשתנים אינם תואמים');
    const pairs = xValues
        .map((x, i) => [Number(x), Number(yValues[i])])
        .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y)), n = pairs.length;
    if (n < 4)
        throw Error('נדרשות לפחות ארבע תצפיות שלמות לרגרסיה');
    const xs = pairs.map((p) => p[0]), ys = pairs.map((p) => p[1]), mx = xs.reduce((s, x) => s + x, 0) / n, my = ys.reduce((s, y) => s + y, 0) / n, sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0), syy = ys.reduce((s, y) => s + (y - my) ** 2, 0), sxy = pairs.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0);
    if (!sxx || !syy)
        throw Error('לא ניתן לחשב רגרסיה כשאין שונות באחד המשתנים');
    const slope = sxy / sxx, intercept = my - slope * mx, r = sxy / Math.sqrt(sxx * syy), R2 = r * r, df1 = 1, df2 = n - 2, F = R2 >= 1 ? Infinity : (R2 / (1 - R2)) * df2, p = R2 >= 1 ? 0 : 1 - regularizedBeta(F / (F + df2), df1 / 2, df2 / 2), residual = syy - (sxy * sxy) / sxx, seSlope = Math.sqrt(residual / df2 / sxx), t = seSlope ? slope / seSlope : null;
    return {
        n,
        slope,
        intercept,
        r,
        R2,
        F,
        df1,
        df2,
        p,
        seSlope,
        t,
        pMethod: 'simple linear regression; F test for overall model',
    };
}
module.exports = {
    regularizedBeta,
    twoTailedTP,
    tCritical,
    quantile,
    meanSd,
    pearson,
    spearman,
    welch,
    mannWhitney,
    oneWayAnova,
    chiSquare,
    linearRegression,
};
