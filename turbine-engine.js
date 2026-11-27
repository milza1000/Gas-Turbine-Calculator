/**
 * Industrialist v1.1 Gas Turbine Simulation Engine (Kelvin-Standardized)
 * Supports all 18 fuels (Gas, Gasoline, Diesel, Oil) & 1-7+ Medium Compressors
 */

export const KELVIN_OFFSET = 273.15;
export const MAX_CHAMBER_O2_CAP = 7.10; // Per-chamber stoichiometric O2 mixing ceiling

export const toKelvin = (degC) => degC + KELVIN_OFFSET;
export const toCelsius = (kelvin) => kelvin - KELVIN_OFFSET;

export const COMPRESSOR_STAGES = {
  1: { pOut: 0.55, tOut: 175.0, baseO2: 2.02, massCoeff: 0.155, shaftDrag: 25.00 },
  2: { pOut: 1.02, tOut: 285.0, baseO2: 2.70, massCoeff: 0.215, shaftDrag: 66.00 },
  3: { pOut: 1.92, tOut: 410.0, baseO2: 3.72, massCoeff: 0.282, shaftDrag: 122.15 },
  4: { pOut: 3.70, tOut: 551.2, baseO2: 5.00, massCoeff: 0.387, shaftDrag: 231.44 },
  5: { pOut: 7.00, tOut: 716.6, baseO2: 6.88, massCoeff: 0.450, shaftDrag: 360.96 },
  6: { pOut: 13.50, tOut: 921.1, baseO2: 9.88, massCoeff: 0.502, shaftDrag: 509.34 },
  7: { pOut: 26.40, tOut: 1172.7, baseO2: 13.85, massCoeff: 0.585, shaftDrag: 734.60 }
};

/**
 * Master Fuel Configuration
 * Temperature thresholds (minTempK, maxTempK) are stored in exact Kelvin (K).
 */
export const FUELS_CONFIG = {
  "-": {
    name: "Empty (Pass-through)", category: "None",
    o2Mult: 0, minMPa: 0, minTempK: 0, maxTempK: Infinity, massAdd: 0
  },

  // --- Gas Group (7) ---
  "H": {
    name: "Hydrogen", category: "Gas",
    o2Mult: 0.50, minMPa: 0.4, minTempK: 1100, maxTempK: 1875, massAdd: 0.0020
  },
  "PH": {
    name: "Pressurized Hydrogen", category: "Gas",
    o2Mult: 3.20, minMPa: 1.7, minTempK: 1100, maxTempK: 1575, highPThreshold: 5.9, massAdd: 0.0153
  },
  "M": {
    name: "Methane", category: "Gas",
    o2Mult: 1.00, minMPa: 0.4, minTempK: 0, maxTempK: 1275, massAdd: 0.0050
  },
  "WFG": {
    name: "Water-Free Gas", category: "Gas",
    o2Mult: 1.30, minMPa: 0.4, minTempK: 0, maxTempK: 1420, massAdd: 0.0050
  },
  "NGL": {
    name: "Natural Gas Liquids", category: "Gas",
    o2Mult: 1.40, minMPa: 0.4, minTempK: 0, maxTempK: 1275, massAdd: 0.0140
  },
  "RG": {
    name: "Raw Gas", category: "Gas",
    o2Mult: 1.20, minMPa: 0.4, minTempK: 0, maxTempK: 1420, massAdd: 0.0050
  },
  "TG": {
    name: "Tail Gas", category: "Gas",
    o2Mult: 1.10, minMPa: 0.4, minTempK: 0, maxTempK: 1275, massAdd: 0.0050
  },

  // --- Gasoline Group (3) ---
  "E10": {
    name: "Gasoline E10", category: "Gasoline",
    o2Mult: 5.90, minMPa: 0.4, minTempK: 1150, maxTempK: Infinity, massAdd: 0.0210
  },
  "GAS": {
    name: "Gasoline", category: "Gasoline",
    o2Mult: 7.05, minMPa: 0.4, minTempK: 1240, maxTempK: Infinity, massAdd: 0.0210
  },
  "LG": {
    name: "Leaded Gasoline", category: "Gasoline",
    o2Mult: 10.60, minMPa: 0.4, minTempK: 1450, maxTempK: Infinity, massAdd: 0.0245
  },

  // --- Diesel Group (4) ---
  "RD": {
    name: "Refined Diesel", category: "Diesel",
    o2Mult: 9.40, minMPa: 5.0, minTempK: 1420, maxTempK: Infinity, heatBase: 1005, massAdd: 0.0280
  },
  "D": {
    name: "Diesel", category: "Diesel",
    o2Mult: 9.40, minMPa: 5.0, minTempK: 1420, maxTempK: Infinity, heatBase: 721, massAdd: 0.0280
  },
  "PQD": {
    name: "Poor Quality Diesel", category: "Diesel",
    o2Mult: 9.40, minMPa: 5.0, minTempK: 1420, maxTempK: Infinity, heatBase: 673, massAdd: 0.0280
  },
  "CD": {
    name: "Crude Diesel", category: "Diesel",
    o2Mult: 9.40, minMPa: 0.4, minTempK: 1420, maxTempK: Infinity, heatBase: 564, massAdd: 0.0280
  },

  // --- Oil Group (4) ---
  "LO": {
    name: "Light Oil", category: "Oil",
    o2Mult: 16.20, minMPa: 0.4, minTempK: 1600, maxTempK: Infinity, heatBase: 1020, massAdd: 0.0310
  },
  "CO": {
    name: "Crude Oil", category: "Oil",
    o2Mult: 12.00, minMPa: 5.0, minTempK: 1900, maxTempK: Infinity, heatBase: 1120, massAdd: 0.0320
  },
  "FO": {
    name: "Fracking Oil", category: "Oil",
    o2Mult: 24.00, minMPa: 5.0, minTempK: 1900, maxTempK: Infinity, heatBase: 950, massAdd: 0.0320
  },
  "HO": {
    name: "Heavy Oil", category: "Oil",
    o2Mult: 12.86, minMPa: 5.0, minTempK: 2220, maxTempK: Infinity, heatBase: 920, massAdd: 0.0330
  }
};

function getCompressorSpec(nMed) {
  if (COMPRESSOR_STAGES[nMed]) return COMPRESSOR_STAGES[nMed];
  const pOut = 3.70 * Math.pow(1.92, nMed - 4);
  const tOut = toCelsius(toKelvin(551.2) * Math.pow(pOut / 3.70, 2 / 7));
  return {
    pOut,
    tOut,
    baseO2: 5.00 * Math.pow(1.40, nMed - 4),
    massCoeff: 0.387 * Math.pow((1 + nMed) / 5, 1.15),
    shaftDrag: 231.44 * Math.pow((1 + nMed) / 5, 2.5)
  };
}

export function checkCT(code, tInC, pIn) {
  const spec = FUELS_CONFIG[code];
  if (!spec || code === "-") return false;
  const tK = toKelvin(tInC);

  if (tK < spec.minTempK) return true;
  if (code === "PH") {
    return pIn >= spec.highPThreshold && tK >= spec.maxTempK;
  }
  return tK >= spec.maxTempK;
}

function isBelowIgnition(code, tInC) {
  const spec = FUELS_CONFIG[code];
  if (!spec || spec.category === "None" || spec.category === "Gas") return false;
  return toKelvin(tInC) < spec.minTempK;
}

function calcFuelPollution(code, flowRatio, tInC) {
  if (code === "-" || code === "H" || code === "PH" || flowRatio <= 0) return 0;
  const cold = isBelowIgnition(code, tInC);
  let basePoll = 0;

  switch (code) {
    case "M":   basePoll = 2.49 * (2 - 1 / (1 + Math.exp((tInC - 1020) / 124))); break;
    case "WFG": basePoll = 5.80 * (2 - 0.98 / (1 + Math.exp((tInC - 1032) / 190))); break;
    case "NGL": basePoll = 8.60 * (2 - 0.85 / (1 + Math.exp((tInC - 935) / 62))); break;
    case "RG":  basePoll = 9.20 * (1.55 - 0.5 / (1 + Math.exp((tInC - 900) / 140))); break;
    case "TG":  basePoll = 14.0 * (2 - 1 / (1 + Math.exp((tInC - 905) / 80))); break;
    case "E10": basePoll = cold ? 111.00 : Math.min(76.5, 70.37 + 0.024 * Math.max(0, tInC - 921)); break;
    case "GAS": basePoll = cold ? 146.80 : 98.90; break;
    case "LG":  basePoll = cold ? 432.00 : 253.65; break;
    case "RD":  basePoll = cold ? 146.88 : Math.max(90, 104.2 - 0.078 * (tInC - 1354)); break;
    case "D":   basePoll = cold ? 155.52 : Math.max(98, 113.3 - 0.078 * (tInC - 1354)); break;
    case "PQD": basePoll = cold ? 164.16 : Math.max(104, 119.7 - 0.078 * (tInC - 1354)); break;
    case "CD":  basePoll = cold ? 172.80 : Math.max(112, 127.5 - 0.078 * (tInC - 1354)); break;
    case "LO":  basePoll = cold ? 241.92 : 161.28; break;
    case "CO":  basePoll = cold ? 259.20 : 154.29; break;
    case "FO":  basePoll = cold ? 293.76 : 192.51; break;
    case "HO":  basePoll = cold ? 259.20 : 172.80; break;
  }
  return flowRatio * basePoll;
}

function calcChamberDeltaT(code, flowRatio, o2Avail, pIn, tInC, hasCP, heatScale, richStack) {
  const fuel = FUELS_CONFIG[code];
  if (!fuel || code === "-" || flowRatio <= 0) return { dT: 0, o2Used: 0 };

  const tK = toKelvin(tInC);
  const usableO2 = Math.min(o2Avail, MAX_CHAMBER_O2_CAP);
  const maxBurnRatio = fuel.o2Mult > 0 ? usableO2 / fuel.o2Mult : flowRatio;
  const burnedRatio = Math.min(flowRatio, maxBurnRatio);
  const excessRatio = Math.max(0, flowRatio - burnedRatio);

  const unignitedLiquid = isBelowIgnition(code, tInC);
  const o2Used = unignitedLiquid ? 0 : burnedRatio * fuel.o2Mult;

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
        ? -30 * flowRatio
        : burnedRatio * (672 / (1 + Math.exp((tInC - 1590) / 130)));
      break;
    case "GAS":
      rawHeat = unignitedLiquid
        ? flowRatio * (-72 + 195 * Math.max(0, (tInC - 806) / 115))
        : burnedRatio * (640 / (1 + Math.exp((tInC - 1560) / 130)));
      break;
    case "LG":
      rawHeat = unignitedLiquid
        ? -82 * flowRatio
        : burnedRatio * (810 / (1 + Math.exp((tInC - 1920) / 160)));
      break;
    case "RD": case "D": case "PQD": case "CD":
      rawHeat = unignitedLiquid
        ? -115 * flowRatio
        : burnedRatio * fuel.heatBase * Math.min(1, (tInC - 990) / 470) / (1 + Math.exp((tInC - 1900) / 150));
      break;
    case "LO":
      rawHeat = unignitedLiquid
        ? -135 * flowRatio
        : burnedRatio * (fuel.heatBase / (1 + Math.exp((tInC - 1950) / 160)));
      break;
    case "CO": case "FO":
      rawHeat = unignitedLiquid
        ? (code === "CO" ? -145 : -150) * flowRatio
        : burnedRatio * (fuel.heatBase / (1 + Math.exp((tInC - 2050) / 180)));
      break;
    case "HO":
      rawHeat = unignitedLiquid
        ? -155 * flowRatio
        : burnedRatio * fuel.heatBase * Math.min(1, Math.max(0.08, (tK - 2213) / 120)) / (1 + Math.exp((tInC - 2150) / 180));
      break;
  }

  let excessPenalty = 0;
  if (!unignitedLiquid && excessRatio > 0) {
    if (code === "PH") {
      excessPenalty = excessRatio * (2.5 - 1.35 * richStack - 0.03 * richStack * richStack);
    } else if (fuel.category === "Gasoline") {
      excessPenalty = -80 * excessRatio;
    } else if (fuel.category === "Diesel" || fuel.category === "Oil") {
      excessPenalty = -115 * excessRatio;
    }
  }

  return {
    dT: (cpMult * rawHeat) / heatScale + excessPenalty,
    o2Used
  };
}

/**
 * Main Simulation Function
 * @param {Object} params
 * @param {number} params.blades - Number of Turbine Blades (B)
 * @param {number} params.mediums - Number of Medium Compressors (M)
 * @param {number} params.airIntakes - Number of Air Intakes (excluding MO port)
 * @param {boolean} params.useMachineOil - Whether Machine Oil is supplied (x1.4 output)
 * @param {Array<{fuel: string, flow: number}>} params.chambers - Ordered Blade -> Med (index 0 = 1.1)
 */
export function simulateTurbine({ blades, mediums, airIntakes, useMachineOil = true, chambers }) {
  const nComb = chambers.length;
  const optIntakes = 2 * (1 + mediums);
  const intakeRatio = Math.min(1, Math.max(0, airIntakes) / optIntakes);

  const comp = getCompressorSpec(mediums);
  const heatScale = Math.pow((1 + mediums) / 5, 0.72) * Math.pow(intakeRatio, 0.80);

  let currentO2 = comp.baseO2 * intakeRatio;
  let currentTemp = comp.tOut * (0.35 + 0.65 * intakeRatio);
  let richStack = 0;
  let totalPollution = 0;
  let fuelMassBonus = 0;

  const chamberResults = new Array(nComb);

  // Iterate upstream-to-downstream: from Med side (nComb - 1) to Blade side (0)
  for (let i = nComb - 1; i >= 0; i--) {
    const stepFromMed = (nComb - 1) - i;
    const pIn = comp.pOut * Math.pow(0.95, stepFromMed) * intakeRatio;
    const tIn = currentTemp;
    const o2In = currentO2;

    const { fuel: code = "-", flow = 0 } = chambers[i];
    const clampedFlow = Math.max(0, Math.min(120, Number(flow) || 0));
    const flowRatio = clampedFlow / 120;
    const spec = FUELS_CONFIG[code] || FUELS_CONFIG["-"];

    const warnings = [];
    if (code !== "-" && clampedFlow > 0) {
      const o2Needed = flowRatio * spec.o2Mult;
      const usableO2 = Math.min(o2In, MAX_CHAMBER_O2_CAP);
      if (o2Needed > usableO2 + 0.001) warnings.push("LA");
      if (checkCT(code, tIn, pIn)) warnings.push("CT");
      if (pIn < spec.minMPa) warnings.push("CP");
    }

    const hasCP = warnings.includes("CP");
    if (o2In <= 0.05 && code !== "-") richStack += flowRatio;
    else if (code !== "-") richStack = 0;

    const { dT, o2Used } = calcChamberDeltaT(
      code, flowRatio, o2In, pIn, tIn, hasCP, heatScale, richStack
    );

    const poll = calcFuelPollution(code, flowRatio, tIn);
    totalPollution += poll;
    if (code !== "-") fuelMassBonus += flowRatio * spec.massAdd;

    currentTemp = tIn + dT;
    currentO2 = Math.max(0, o2In - o2Used);

    chamberResults[i] = {
      label: `1.${i + 1}`,
      fuel: code,
      flow: clampedFlow,
      pIn: Number(pIn.toFixed(2)),
      tIn: Number(tIn.toFixed(1)),
      tInK: Number(toKelvin(tIn).toFixed(1)),
      tOut: Number(currentTemp.toFixed(1)),
      o2In: Number(o2In.toFixed(2)),
      o2Out: Number(currentO2.toFixed(2)),
      pollution: Number(poll.toFixed(2)),
      warnings
    };
  }

  // Blade Inlet conditions
  const pBladeIn = comp.pOut * Math.pow(0.95, nComb) * intakeRatio;
  const tBladeIn = currentTemp;

  // Available thermal energy & blade extraction (50% per blade stage)
  const totalMassFactor = comp.massCoeff * Math.pow(intakeRatio, 0.845) + fuelMassBonus;
  const expansionFactor = 1 - Math.pow(Math.max(0.1, pBladeIn) / 0.1, -2 / 7);
  const eAvail = totalMassFactor * toKelvin(tBladeIn) * expansionFactor;

  const extractedGross = eAvail * (1 - Math.pow(0.5, blades));
  const extraIntakes = Math.max(0, airIntakes - optIntakes);
  const mechLoss = 12.986 * blades + comp.shaftDrag * Math.pow(intakeRatio, 0.78) + (0.04 / 1.4) * extraIntakes;

  const oilMult = useMachineOil ? 1.4 : 1.0;
  const netPower = Math.max(0, (extractedGross - mechLoss) * oilMult);
  const tripped = (extractedGross - mechLoss) <= 0;
  const machineOilRate = useMachineOil && !tripped ? netPower / 70 : 0;

  return {
    netPower: Number(netPower.toFixed(2)),
    totalPollution: Number(totalPollution.toFixed(2)),
    machineOilRate: Number(machineOilRate.toFixed(2)),
    optimalIntakes: optIntakes,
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

/**
 * Helper: Auto-Throttle a specific chamber index to maximum flow without triggering LA
 */
export function getMaxSafeFlow(chambers, targetIndex, mediums, airIntakes) {
  const code = chambers[targetIndex]?.fuel;
  const spec = FUELS_CONFIG[code];
  if (!spec || code === "-" || spec.o2Mult <= 0) return 0;

  const optIntakes = 2 * (1 + mediums);
  const intakeRatio = Math.min(1, Math.max(0, airIntakes) / optIntakes);
  const comp = getCompressorSpec(mediums);

  let o2 = comp.baseO2 * intakeRatio;
  for (let i = chambers.length - 1; i > targetIndex; i--) {
    const upCode = chambers[i].fuel;
    const upFlow = Math.max(0, Math.min(120, Number(chambers[i].flow) || 0));
    const upSpec = FUELS_CONFIG[upCode];
    if (upSpec && upCode !== "-") {
      const used = Math.min(o2, MAX_CHAMBER_O2_CAP, (upFlow / 120) * upSpec.o2Mult);
      o2 = Math.max(0, o2 - used);
    }
  }

  const usable = Math.min(o2, MAX_CHAMBER_O2_CAP);
  return Math.min(120, Math.floor((usable / spec.o2Mult) * 120));
}
