/**
 * Industrialist v1.1 Gas Turbine Calibrated Engine v2 (18 Fuels, Kelvin-Standardized)
 * Plain JS (works directly in 2-file index.html + script.js without bundler)
 */

const KELVIN_OFFSET = 273.15;
const MAX_CHAMBER_O2_CAP = 6.00; // Per-chamber O2 mixing limit

const toKelvin = (degC) => degC + KELVIN_OFFSET;
const toCelsius = (kelvin) => kelvin - KELVIN_OFFSET;

const COMPRESSOR_STAGES = {
  1: { pOut: 0.58, tOut: 214.9, baseO2: 2.02, sAir: 0.650, massCoeff: 0.155, shaftDrag: 19.20 },
  2: { pOut: 1.12, tOut: 308.1, baseO2: 2.70, sAir: 0.770, massCoeff: 0.215, shaftDrag: 79.10 },
  3: { pOut: 2.02, tOut: 417.5, baseO2: 3.72, sAir: 0.885, massCoeff: 0.282, shaftDrag: 116.50 },
  4: { pOut: 3.72, tOut: 551.2, baseO2: 5.00, sAir: 1.000, massCoeff: 0.387, shaftDrag: 231.44 },
  5: { pOut: 7.02, tOut: 716.6, baseO2: 6.88, sAir: 1.155, massCoeff: 0.450, shaftDrag: 360.96 },
  6: { pOut: 13.52, tOut: 921.1, baseO2: 10.55, sAir: 1.235, massCoeff: 0.502, shaftDrag: 509.34 },
  7: { pOut: 26.42, tOut: 1172.7, baseO2: 13.85, sAir: 1.305, massCoeff: 0.510, shaftDrag: 626.41 }
};

const FUELS_CONFIG = {
  "-":   { name: "Empty (Pass-through)", category: "None",     o2Mult: 0,     minMPa: 0,   minTempK: 0,    maxTempK: Infinity, massAdd: 0 },
  // Gas (7)
  "H":   { name: "Hydrogen",             category: "Gas",      o2Mult: 0.50,  minMPa: 0.4, minTempK: 1100, maxTempK: 1875,     massAdd: 0.0020 },
  "PH":  { name: "Pressurized Hydrogen", category: "Gas",      o2Mult: 3.20,  minMPa: 1.7, minTempK: 1100, maxTempK: 1575,     highPThreshold: 5.9, massAdd: 0.0147 },
  "M":   { name: "Methane",              category: "Gas",      o2Mult: 1.00,  minMPa: 0.4, minTempK: 0,    maxTempK: 1275,     massAdd: 0.0050 },
  "WFG": { name: "Water-Free Gas",       category: "Gas",      o2Mult: 1.30,  minMPa: 0.4, minTempK: 0,    maxTempK: 1420,     massAdd: 0.0050 },
  "NGL": { name: "Natural Gas Liquids",  category: "Gas",      o2Mult: 1.40,  minMPa: 0.4, minTempK: 0,    maxTempK: 1275,     massAdd: 0.0140 },
  "RG":  { name: "Raw Gas",              category: "Gas",      o2Mult: 1.20,  minMPa: 0.4, minTempK: 0,    maxTempK: 1420,     massAdd: 0.0050 },
  "TG":  { name: "Tail Gas",             category: "Gas",      o2Mult: 1.10,  minMPa: 0.4, minTempK: 0,    maxTempK: 1275,     massAdd: 0.0050 },
  // Gasoline (3)
  "E10": { name: "Gasoline E10",         category: "Gasoline", o2Mult: 5.90,  minMPa: 0.4, minTempK: 1150, maxTempK: Infinity, massAdd: 0.0210 },
  "GAS": { name: "Gasoline",             category: "Gasoline", o2Mult: 7.05,  minMPa: 0.4, minTempK: 1240, maxTempK: Infinity, massAdd: 0.0210 },
  "LG":  { name: "Leaded Gasoline",      category: "Gasoline", o2Mult: 8.60,  coldO2Mult: 5.90, minMPa: 0.4, minTempK: 1450, maxTempK: Infinity, massAdd: 0.0245 },
  // Diesel (4)
  "RD":  { name: "Refined Diesel",       category: "Diesel",   o2Mult: 9.40,  minMPa: 5.0, minTempK: 1420, maxTempK: Infinity, heatBase: 1045, massAdd: 0.0280 },
  "D":   { name: "Diesel",               category: "Diesel",   o2Mult: 9.40,  minMPa: 5.0, minTempK: 1420, maxTempK: Infinity, heatBase: 750,  massAdd: 0.0280 },
  "PQD": { name: "Poor Quality Diesel",  category: "Diesel",   o2Mult: 9.40,  minMPa: 5.0, minTempK: 1420, maxTempK: Infinity, heatBase: 700,  massAdd: 0.0280 },
  "CD":  { name: "Crude Diesel",         category: "Diesel",   o2Mult: 9.40,  minMPa: 0.4, minTempK: 1420, maxTempK: Infinity, heatBase: 586,  massAdd: 0.0280 },
  // Oil (4)
  "LO":  { name: "Light Oil",            category: "Oil",      o2Mult: 16.00, minMPa: 0.4, minTempK: 1600, maxTempK: Infinity, heatBase: 575,  massAdd: 0.0310 },
  "CO":  { name: "Crude Oil",            category: "Oil",      o2Mult: 12.00, minMPa: 5.0, minTempK: 1900, maxTempK: Infinity, heatBase: 920,  massAdd: 0.0320 },
  "FO":  { name: "Fracking Oil",         category: "Oil",      o2Mult: 24.00, minMPa: 5.0, minTempK: 1900, maxTempK: Infinity, heatBase: 760,  massAdd: 0.0320 },
  "HO":  { name: "Heavy Oil",            category: "Oil",      o2Mult: 12.86, minMPa: 5.0, minTempK: 2220, maxTempK: Infinity, heatBase: 850,  massAdd: 0.0330 }
};

function getCompressorSpec(nMed) {
  if (COMPRESSOR_STAGES[nMed]) return COMPRESSOR_STAGES[nMed];
  const pOut = Math.exp(-1.077 + 0.569 * nMed + 0.0075 * nMed * nMed);
  const tOut = 293.15 * Math.pow(pOut / 0.1, 2 / 7) - KELVIN_OFFSET;
  return {
    pOut,
    tOut,
    baseO2: 1.42 * Math.pow(1.38, nMed),
    sAir: Math.pow((1 + nMed) / 5, 0.68),
    massCoeff: 0.387 * Math.pow((1 + nMed) / 5, 1.10),
    shaftDrag: 231.44 * Math.pow((1 + nMed) / 5, 2.35)
  };
}

function isBelowIgnition(code, tInC) {
  const spec = FUELS_CONFIG[code];
  if (!spec || spec.category === "None" || spec.category === "Gas") return false;
  return toKelvin(tInC) < spec.minTempK;
}

function getEffectiveO2Mult(code, tInC) {
  const spec = FUELS_CONFIG[code];
  if (!spec) return 0;
  if (code === "LG" && isBelowIgnition(code, tInC)) return spec.coldO2Mult;
  return spec.o2Mult;
}

function checkCT(code, tInC, pIn) {
  const spec = FUELS_CONFIG[code];
  if (!spec || code === "-") return false;
  const tK = toKelvin(tInC);
  if (tK < spec.minTempK) return true;
  if (code === "PH") return pIn >= spec.highPThreshold && tK >= spec.maxTempK;
  return tK >= spec.maxTempK;
}

function calcFuelPollution(code, flowRatio, burnedRatio, tInC) {
  if (code === "-" || code === "H" || code === "PH" || flowRatio <= 0) return 0;
  const spec = FUELS_CONFIG[code];
  const cold = isBelowIgnition(code, tInC);

  if (spec.category === "Gas") {
    let basePoll = 0;
    switch (code) {
      case "M":   basePoll = 2.49 * (2 - 1 / (1 + Math.exp((tInC - 1020) / 124))); break;
      case "WFG": basePoll = 5.80 * (2 - 0.98 / (1 + Math.exp((tInC - 1032) / 190))); break;
      case "NGL": basePoll = 8.60 * (2 - 0.85 / (1 + Math.exp((tInC - 935) / 62))); break;
      case "RG":  basePoll = 9.20 * (1.55 - 0.5 / (1 + Math.exp((tInC - 900) / 140))); break;
      case "TG":  basePoll = 14.0 * (2 - 1 / (1 + Math.exp((tInC - 905) / 80))); break;
    }
    return flowRatio * basePoll;
  }

  let normalRate = 0, coldRate = 0;
  switch (code) {
    case "E10": normalRate = Math.min(76.5, 70.37 + 0.024 * Math.max(0, tInC - 921)); coldRate = 111.00; break;
    case "GAS": normalRate = 98.90;  coldRate = 146.80; break;
    case "LG":  normalRate = 268.00; coldRate = 432.00; break;
    case "RD":  normalRate = Math.max(90,  104.2 - 0.078 * (tInC - 1354)); coldRate = 146.88; break;
    case "D":   normalRate = Math.max(98,  113.3 - 0.078 * (tInC - 1354)); coldRate = 155.52; break;
    case "PQD": normalRate = Math.max(104, 119.7 - 0.078 * (tInC - 1354)); coldRate = 164.16; break;
    case "CD":  normalRate = Math.max(112, 127.5 - 0.078 * (tInC - 1354)); coldRate = 172.80; break;
    case "LO":  normalRate = 161.28; coldRate = 241.92; break;
    case "CO":  normalRate = 154.29; coldRate = 259.20; break;
    case "FO":  normalRate = 192.51; coldRate = 293.76; break;
    case "HO":  normalRate = 172.80; coldRate = 259.20; break;
  }

  if (cold) return flowRatio * coldRate;
  const excessRatio = Math.max(0, flowRatio - burnedRatio);
  return burnedRatio * normalRate + excessRatio * coldRate;
}

function calcChamberDeltaT(code, flowRatio, o2Avail, pIn, tInC, hasCP, heatScale, richStack) {
  const fuel = FUELS_CONFIG[code];
  if (!fuel || code === "-" || flowRatio <= 0) return { dT: 0, o2Used: 0, burnedRatio: 0 };

  const tK = toKelvin(tInC);
  const effO2Mult = getEffectiveO2Mult(code, tInC);
  const usableO2 = Math.min(o2Avail, MAX_CHAMBER_O2_CAP);
  const maxBurnRatio = effO2Mult > 0 ? usableO2 / effO2Mult : flowRatio;
  const burnedRatio = Math.min(flowRatio, maxBurnRatio);
  const excessRatio = Math.max(0, flowRatio - burnedRatio);
  const o2Used = burnedRatio * effO2Mult;

  const unignitedLiquid = isBelowIgnition(code, tInC);
  if (code === "LG" && !unignitedLiquid) {
    const dT = Math.max(0, 2090 - tInC) * (1 - Math.exp(-1.42 * burnedRatio)) - 15 * excessRatio;
    return { dT, o2Used, burnedRatio };
  }

  const cpMult = (hasCP && !unignitedLiquid) ? 0.55 : 1.0;
  let rawHeat = 0;

  switch (code) {
    case "M":
      rawHeat = burnedRatio * (261.5 / (1 + Math.exp((tInC - 1020) / 124)));
      break;
    case "H":
      rawHeat = burnedRatio * (tK < fuel.minTempK
        ? 35.1 * Math.max(0, (tInC - 500) / 306.3)
        : 61.5 / (1 + Math.exp((tInC - 1380) / 110)));
      break;
    case "PH":
      rawHeat = burnedRatio * (tK < fuel.minTempK
        ? 120 * Math.max(0, (tInC - 500) / 306.3)
        : 504 / (1 + Math.exp((tInC - 1315) / 98)));
      break;
    case "WFG":
      rawHeat = burnedRatio * (122 / (1 + Math.exp((tInC - 1032) / 190)));
      break;
    case "NGL":
      rawHeat = burnedRatio * (233 / (1 + Math.exp((tInC - 935) / 62)));
      break;
    case "RG":
      rawHeat = burnedRatio * (45 / (1 + Math.exp((tInC - 900) / 140)));
      break;
    case "TG":
      rawHeat = burnedRatio * (190 / (1 + Math.exp((tInC - 905) / 80)) - 42);
      break;
    case "E10":
      rawHeat = unignitedLiquid
        ? -55 * flowRatio
        : burnedRatio * (668 / (1 + Math.exp((tInC - 1590) / 130)));
      break;
    case "GAS":
      rawHeat = unignitedLiquid
        ? flowRatio * (-72 + 195 * Math.max(0, (tInC - 806) / 115))
        : burnedRatio * (640 / (1 + Math.exp((tInC - 1560) / 130)));
      break;
    case "RD": case "D": case "PQD": case "CD":
      rawHeat = unignitedLiquid
        ? -120 * flowRatio
        : burnedRatio * fuel.heatBase * Math.min(1, (tInC - 990) / 470) / (1 + Math.exp((tInC - 1900) / 150));
      break;
    case "LO":
      rawHeat = unignitedLiquid
        ? -97 * flowRatio
        : burnedRatio * (fuel.heatBase / (1 + Math.exp((tInC - 1950) / 160)));
      break;
    case "CO": case "FO":
      rawHeat = unignitedLiquid
        ? -136 * flowRatio
        : burnedRatio * (fuel.heatBase / (1 + Math.exp((tInC - 2050) / 180)));
      break;
    case "HO":
      rawHeat = unignitedLiquid
        ? -150 * flowRatio
        : burnedRatio * fuel.heatBase * Math.min(1, Math.max(0.18, (tK - 2215) / 80)) / (1 + Math.exp((tInC - 2150) / 180));
      break;
  }

  let excessPenalty = 0;
  if (!unignitedLiquid && excessRatio > 0) {
    if (code === "PH") {
      excessPenalty = excessRatio * (2.5 - 1.35 * richStack - 0.03 * richStack * richStack);
    } else if (fuel.category === "Gasoline") {
      excessPenalty = -80 * excessRatio;
    } else if (fuel.category === "Diesel") {
      excessPenalty = -115 * excessRatio;
    } else if (fuel.category === "Oil") {
      excessPenalty = -50 * excessRatio;
    }
  }

  return {
    dT: (cpMult * rawHeat) / heatScale + excessPenalty,
    o2Used,
    burnedRatio
  };
}

/**
 * Main Simulation Function
 * Note: `airIntake2` = Side Air Intake 2 count (Optimal = 2*mediums + 1, e.g. 9 for 4M, 11 for 5M, 13 for 6M, 15 for 7M).
 * If your UI passes `airIntakes` instead, both names are supported below.
 */
function simulateTurbine({ blades, mediums, airIntake2, airIntakes, useMachineOil = true, chambers }) {
  const nComb = chambers.length;
  const sideIntakes = airIntake2 !== undefined ? airIntake2 : airIntakes;
  const optIntake2 = 2 * (1 + mediums) - 1; // +1 front Air Intake 1 is automatic
  const intakeRatio = Math.min(1, Math.max(1, sideIntakes + 1) / (optIntake2 + 1));

  const comp = getCompressorSpec(mediums);
  const heatScale = comp.sAir * Math.pow(intakeRatio, 0.80);

  let currentO2 = comp.baseO2 * intakeRatio;
  let currentTemp = comp.tOut; // Compressor outlet temp stays constant
  let richStack = 0;
  let totalPollution = 0;
  let fuelMassBonus = 0;

  const chamberResults = new Array(nComb);

  // Flow direction: Med side (nComb - 1) -> Blade side (0 = 1.1)
  for (let i = nComb - 1; i >= 0; i--) {
    const stepFromMed = (nComb - 1) - i;
    const pIn = comp.pOut * Math.pow(0.9501, stepFromMed);
    const tIn = currentTemp;
    const o2In = currentO2;

    const { fuel: code = "-", flow = 0 } = chambers[i];
    const clampedFlow = Math.max(0, Math.min(120, Number(flow) || 0));
    const flowRatio = clampedFlow / 120;
    const spec = FUELS_CONFIG[code] || FUELS_CONFIG["-"];
    const effO2Mult = getEffectiveO2Mult(code, tIn);

    const warnings = [];
    if (code !== "-" && clampedFlow > 0) {
      const o2Needed = flowRatio * effO2Mult;
      const usableO2 = Math.min(o2In, MAX_CHAMBER_O2_CAP);
      if (o2Needed > usableO2 + 0.001) warnings.push("LA");
      if (checkCT(code, tIn, pIn)) warnings.push("CT");
      if (pIn < spec.minMPa) warnings.push("CP");
    }

    const hasCP = warnings.includes("CP");
    if (o2In <= 0.05 && code !== "-") richStack += flowRatio;
    else if (code !== "-") richStack = 0;

    const { dT, o2Used, burnedRatio } = calcChamberDeltaT(
      code, flowRatio, o2In, pIn, tIn, hasCP, heatScale, richStack
    );

    const poll = calcFuelPollution(code, flowRatio, burnedRatio, tIn);
    totalPollution += poll;
    if (code !== "-") fuelMassBonus += flowRatio * spec.massAdd;

    currentTemp = tIn + dT;
    currentO2 = Math.max(0, o2In - o2Used);

    chamberResults[i] = {
      label: `1.${i + 1}`,
      fuel: code,
      flow: clampedFlow,
      pIn: Number(pIn.toFixed(1)),
      tIn: Number(tIn.toFixed(1)),
      tInK: Number(toKelvin(tIn).toFixed(1)),
      tOut: Number(currentTemp.toFixed(1)),
      o2In: Number(o2In.toFixed(2)),
      o2Out: Number(currentO2.toFixed(2)),
      pollution: Number(poll.toFixed(2)),
      warnings
    };
  }

  const pBladeIn = comp.pOut * Math.pow(0.9501, nComb);
  const tBladeIn = currentTemp;

  // 52.2% extraction per blade stage (0.478 remaining per stage)
  const totalMassFactor = comp.massCoeff * Math.pow(intakeRatio, 0.845) + fuelMassBonus;
  const expansionFactor = 1 - Math.pow(Math.max(0.1, pBladeIn) / 0.1, -2 / 7);
  const eAvail = totalMassFactor * toKelvin(tBladeIn) * expansionFactor;

  const extractedGross = eAvail * (1 - Math.pow(0.478, blades));
  const extraIntakes = Math.max(0, sideIntakes - optIntake2);
  const mechLoss = 12.093 * blades + comp.shaftDrag * Math.pow(intakeRatio, 0.78) + (0.04 / 1.4) * extraIntakes;

  const oilMult = useMachineOil ? 1.4 : 1.0;
  const rawNet = extractedGross - mechLoss;
  const netPower = Math.max(0, rawNet * oilMult);
  const tripped = rawNet <= 0;
  const machineOilRate = useMachineOil && !tripped ? netPower / 70 : 0;
  const totalParts = blades + nComb + mediums + sideIntakes + 3; // +1 Large Comp, +1 Intake 1, +1 Gen

  return {
    netPower: Number(netPower.toFixed(2)),
    totalPollution: Number(totalPollution.toFixed(2)),
    machineOilRate: Number(machineOilRate.toFixed(2)),
    optimalIntake2: optIntake2,
    totalParts,
    o2Remaining: Number(currentO2.toFixed(2)),
    bladeInlet: {
      pressureMPa: Number(pBladeIn.toFixed(2)),
      tempC: Number(tBladeIn.toFixed(1)),
      tempK: Number(toKelvin(tBladeIn).toFixed(1))
    },
    tripped,
    chambers: chamberResults
  };
}

function getMaxSafeFlow(chambers, targetIndex, mediums, sideIntakes) {
  const code = chambers[targetIndex]?.fuel;
  const spec = FUELS_CONFIG[code];
  if (!spec || code === "-" || spec.o2Mult <= 0) return 0;

  const optIntake2 = 2 * (1 + mediums) - 1;
  const intakeRatio = Math.min(1, Math.max(1, sideIntakes + 1) / (optIntake2 + 1));
  const comp = getCompressorSpec(mediums);

  // Run upstream simulation to get exact tIn & o2In at targetIndex
  const sim = simulateTurbine({ blades: 5, mediums, airIntake2: sideIntakes, chambers });
  const stage = sim.chambers[targetIndex];
  const effO2Mult = getEffectiveO2Mult(code, stage.tIn);
  const usable = Math.min(stage.o2In, MAX_CHAMBER_O2_CAP);

  return Math.min(120, Math.floor((usable / effO2Mult) * 120));
}
