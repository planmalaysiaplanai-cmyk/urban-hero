import { FLOOD_STRATEGY, HEAT_STRATEGY, WILDFIRE_STRATEGY } from '../scenarios/strategyDefinitions.js';

const evacuation = (city) => { city.activateRoute(); city.startEvacuation(); };

export const CITY_PROFILES = {
  flood: {
    hazard: FLOOD_STRATEGY.hazard,
    start(city) { city.startFloodRise(.44); city.activatePumps(); },
    shock(city) { city.failPump(); },
    event: 'Air naik dan pam hospital berhenti.',
    steps: [
      [evacuation, 'Laluan pemindahan dibuka dan penduduk bergerak ke tempat selamat.'],
      [city => city.restorePumpPower(), 'Kuasa simpanan dihidupkan dan pam berfungsi semula.'],
      [city => city.openRetentionBasin(), 'Kolam takungan dibuka untuk menampung lebihan air.']
    ]
  },
  frozen: {
    // East-grid surge from the original Frozen Storm scenario.
    hazard: ['thunder', [8.4, 8.2], [5.35, -3.2]],
    start() {},
    shock(city) { city.triggerWindShift(); city.failPower(); },
    event: 'Ribut semakin kuat. Klinik terputus bekalan elektrik.',
    steps: [
      [evacuation, 'Laluan ke tempat perlindungan dibuka.'],
      [city => { city.stageHospitalMicrogrid(); city.reroutePower(); }, 'Bekalan simpanan membantu klinik kembali beroperasi.'],
      [city => { city.setRoadHeating(); city.activateRoute(); }, 'Pasukan jalan membersihkan laluan supaya bantuan boleh sampai.']
    ]
  },
  heat: {
    hazard: HEAT_STRATEGY.hazard,
    start(city) { city.startHeatwave(.58); },
    shock(city) { city.failCoolingFeeder(); },
    event: 'Bekalan elektrik di dewan rehat terputus.',
    steps: [
      [city => city.activateCoolingHubs(), 'Dewan sejuk dibuka untuk orang ramai.'],
      [city => { city.shedNonCriticalLoads(); city.restoreCoolingNetwork(); }, 'Bekalan elektrik di dewan rehat dipulihkan.'],
      [city => city.activateHydrationPoints(), 'Stesen isi air minuman dibuka.']
    ]
  },
  wildfire: {
    hazard: WILDFIRE_STRATEGY.hazard,
    start(city) { city.startWildfire(.50); city.stageFireFlow(); },
    shock(city) { city.triggerEmberBreach(); city.failWaterPressure(); },
    event: 'Angin berubah dan bekalan air kepada pasukan bomba terganggu.',
    steps: [
      [evacuation, 'Penduduk bergerak ke tempat pemindahan melalui laluan yang ditetapkan.'],
      [city => city.restoreMobileFireFlow(), 'Bekalan air bergerak membantu petugas bomba.'],
      [city => city.activateCleanAirShelter(), 'Pusat pemindahan dibuka untuk berehat dan menerima maklumat.']
    ]
  }
};
