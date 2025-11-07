// World's greatest pace calculator

// Core speed constant
const RUNNER_SPEED_DEFAULT = 3.83176 // 7:00/mi in m/s

// State variables (initialized by initializeCalculator() on page load)
let input_m_s = RUNNER_SPEED_DEFAULT;
let race_time_minutes = 0;

// Store last calculated values for mode flipping
let last_calculated_race_time_min = 0;
let last_calculated_pace_m_s = RUNNER_SPEED_DEFAULT;

// ============================================================================
// PRODUCTION DEFAULTS (used for initialization and reset button)
// ============================================================================

// Mode & Distance
const INITIAL_PACE_MODE = "/mi"
const INITIAL_RACE_DISTANCE = "5 km"
const INITIAL_CALC_MODE = "race-to-pace"
const INITIAL_RACE_TIME_MIN = 21.75 // 21:45 for 5k → 7:00/mi (perfect flip-flop!)
const INITIAL_RACE_CATEGORY = "All"

// Display Settings
const INITIAL_PACE_DECIMALS_VISIBLE = false
const INITIAL_RACE_DECIMALS_VISIBLE = false

// Custom pace defaults (for all units)
const INITIAL_CUSTOM_PACE_MODE = "meters"
const INITIAL_CUSTOM_PACE_METERS = 500
const INITIAL_CUSTOM_PACE_YARDS = 440
const INITIAL_CUSTOM_PACE_KM = 1.50
const INITIAL_CUSTOM_PACE_MI = 0.80

// Custom race defaults (for all units)
const INITIAL_CUSTOM_RACE_MODE = "meters"
const INITIAL_CUSTOM_RACE_METERS = 5000
const INITIAL_CUSTOM_RACE_KM = 1.50
const INITIAL_CUSTOM_RACE_MI = 0.80

// Backward compatibility (kept for reference)
const INITIAL_CUSTOM_DISTANCE_METERS = INITIAL_CUSTOM_PACE_METERS
const INITIAL_CUSTOM_RACE_DISTANCE = INITIAL_CUSTOM_RACE_METERS



let pace_mode = "/mi"
let race_distance = "5 km"
let calc_mode = "race-to-pace"
let custom_pace_mode = "meters"


let show_pace_output_decimal = false;
let show_race_output_decimal = false;
let race_hours_mode = "hidden"; // "hidden", "optional", "always-shown"
let use_single_minutes_digit = false; // true for races ≤1 mi, false otherwise

let race_distance_meters = 5000; // DEFAULT

let custom_pace_distance_meters = 500;
let custom_race_distance_meters = 500;

// Mode for the custom race distance, selected by toggles below wheN "custom" is selected for race distance
let custom_race_distance_units = "meters" // meters, km or mi

let pace_distance_meters = 1609.344 // swap when toggling pace buttons to mi km 400 200 custom


// set up race categories
const race_categories = {
    Track: ['400m', '600m', '800m', '1000m', '1200m', '1500m', '1600m', 
        '1 mi', '3000m', '3200m', '2 mi', '5 km', '10 km', 'Custom'],
    XC: ['3000m', '4 km', '5 km' ,'6 km' ,'8 km' ,'10 km', '12 km', 'Custom'],
    Road: ['1 mi', '5 km', '6 km', '8 km', '5 mi', '10 km', '12 km', '15 km', 
        '10 mi', '20 km', 'HM', 'Marathon', 'Custom'],
    All: ['400m', '600m', '800m', '1000m', '1200m', '1500m', '1600m', '1 mi', 
        '3000m', '3200m', '2 mi', '4 km', '5 km', '6 km', '8 km', '5 mi', '10 km', 
        '12 km', '15 km', '10 mi', '20 km', 'HM', 'Marathon', 'Custom']
}


const race_distance_lookup = {
  '400m': 400,
  '600m': 600,
  '800m': 800,
  '1000m': 1000,
  '1200m': 1200,
  '1500m': 1500,
  '1600m': 1600,
  '1 mi': 1609.344,
  '3000m': 3000,
  '3200m': 3200,
  '2 mi': 1609.344*2,
  '4 km': 4000,
  '5 km': 5000,
  '6 km': 6000,
  '8 km': 8000,
  '5 mi': 1609.344*5,
  '10 km': 10000,
  '12 km': 12000,
  '15 km': 15000,
  '10 mi': 16093.44,
  '20 km': 20000,
  'HM': 42195/2,        // Half marathon (21.0975 km)
  'Marathon': 42195     // Marathon (42.195 km)
  // 'Custom' intentionally skipped
};




const show_hours_decimals = {
    show_hours: ['12 km', '15 km', '10 mi', '20 km', 'HM', 'Marathon'],
    // or if custom distance > 10 k
    hours_optional: ['8 km', '5 mi', '10 km'],
    show_decimals: ['400m', '600m', '800m', '1000m', '1200m', '1500m', '1600m', '1 mi'],
    single_minutes_digit: ['400m', '600m', '800m', '1000m', '1200m', '1500m', '1600m', '1 mi']
} 
// TODO: use this as a look up to see what buttons to show


// Pace minutes dial

const d_pace_min_1 = document.querySelector('#pace-min-1')
const d_pace_min_1_up = document.querySelector('#pace-min-1-up')
const d_pace_min_1_down = document.querySelector('#pace-min-1-down')

d_pace_min_1_up.addEventListener('click', () => {
  increment_minutes(d_pace_min_1,1);
  updateResult();
});

d_pace_min_1_down.addEventListener('click', () => {
  increment_minutes(d_pace_min_1,-1);
  updateResult();
});

// pace seconds dial (first digit, 1s place)


const d_pace_sec_1 = document.querySelector('#pace-sec-1')
const d_pace_sec_1_up = document.querySelector('#pace-sec-1-up')
const d_pace_sec_1_down = document.querySelector('#pace-sec-1-down')

d_pace_sec_1_up.addEventListener('click', () => {
  increment_sec_digit(d_pace_sec_1,10,1);
  updateResult();
});

d_pace_sec_1_down.addEventListener('click', () => {
  increment_sec_digit(d_pace_sec_1,10,-1);
  updateResult();
});

// pace seconds dial (second digit, 10s place)
const d_pace_sec_2 = document.querySelector('#pace-sec-2')
const d_pace_sec_2_up = document.querySelector('#pace-sec-2-up')
const d_pace_sec_2_down = document.querySelector('#pace-sec-2-down')

d_pace_sec_2_up.addEventListener('click', () => {
  increment_sec_digit(d_pace_sec_2,6,1);
  updateResult();
});

d_pace_sec_2_down.addEventListener('click', () => {
  increment_sec_digit(d_pace_sec_2,6,-1);
  updateResult();
});

// pace decimal dial
const d_pace_decimal = document.querySelector('#pace-decimal')
const d_pace_decimal_up = document.querySelector('#pace-decimal-up')
const d_pace_decimal_down = document.querySelector('#pace-decimal-down')

d_pace_decimal_up.addEventListener('click', () => {
  increment_sec_digit(d_pace_decimal,10,1);
  updateResult();
});
d_pace_decimal_down.addEventListener('click', () => {
  increment_sec_digit(d_pace_decimal,10,-1);
  updateResult();
});

// For when you disable digits
function zeroOutPaceDecimal(){
    d_pace_decimal.textContent = 0
    updateResult();
}



// incremntor functions
function increment_sec_digit(digit_object, digit_limit, change){
  let digit_val = parseInt(digit_object.textContent);
  // mod ops to circularize
  if (change === 1) {
    digit_val = (digit_val + 1) % digit_limit;
  }
  if (change === -1) {
    digit_val = (digit_val - 1 + digit_limit) % digit_limit;
  }
  // DEAL WITH 0:00 SOMEHOW...
  digit_object.textContent = digit_val;
}

// Dial adjustment
function increment_minutes(digit_object,change, upper_limit = 60){
  let digit_val = parseInt(digit_object.textContent);
  //Disallow > 60
  if (change > 0 && digit_val < upper_limit) {
    digit_object.textContent = digit_val + change
  }
  //Disallow < 0
  if (digit_val > 0 && change < 0) {
    digit_object.textContent = digit_val + change
  }
}

// Single-digit minutes increment (for races ≤1 mile)
function increment_minutes_single_digit(digit_object, change){
  let digit_val = parseInt(digit_object.textContent);
  // Allow 0-40 range
  digit_val = Math.max(0, Math.min(40, digit_val + change));
  digit_object.textContent = digit_val;
}



// ----- Reading speed from digits pace
function readCurrentPace(){

    if (pace_mode == "custom"){
        updateCustomDistance();
    }

    // read hh:mm:ss.00
    var minute_val = parseInt(d_pace_min_1.textContent)
    var sec_val = 10*parseInt(d_pace_sec_2.textContent) + parseInt(d_pace_sec_1.textContent)
    var dec_val = parseInt(d_pace_decimal.textContent)/10 // express in seconds
    var dec_minutes = minute_val + (sec_val + dec_val)/60

    input_m_s = pace_distance_meters/(60*dec_minutes)
}

function readCurrentRaceTime(){
    if (race_distance == "custom"){
        // updateCustomRaceDistance()
    }

    // Force hours to 0 if they're hidden
    let hour_val;
    if (hour_container.classList.contains('hidden')) {
        hour_val = 0;
    } else {
        hour_val = parseInt(race_hours.textContent);
    }

    // Conditionally read minutes based on mode
    let min_val;
    if (use_single_minutes_digit) {
        // Single-digit mode: read directly from race_min_1
        min_val = parseInt(race_min_1.textContent);
    } else {
        // Double-digit mode: combine both dials
        min_val = 10*parseInt(race_min_2.textContent) + parseInt(race_min_1.textContent);
    }

    const sec_val = 10*parseInt(race_sec_2.textContent) + parseInt(race_sec_1.textContent)
    const dec_val = parseInt(race_decimal.textContent)/10 // this is decimal seconds so "1" --> 0.1 sec

    const dec_minutes = 60*hour_val + min_val + sec_val/60 + dec_val/60 // race time in MINUTES

    race_time_minutes = dec_minutes // e.g. 15.5 for 15:30
}




// Takes 4.5 as input and returns "4:30"
function decimal_pace_to_string(pace_decimal){
    let pace_min = Math.floor(pace_decimal)
    //Could be zero!! 
    let pace_sec = (pace_decimal - pace_min)*60
    //e.g. 9.50 --> 30 
    
    //Deal with e.g. 3:59.9 --> 4:00.0
    if (Math.round(pace_sec) === 60) {
        pace_sec = 0
        pace_min = pace_min+1;
    } else {
        pace_sec = Math.round(pace_sec);
    }
    //To formatted string
    res = `${pace_min}:${pace_sec.toString().padStart(2,'0')}` 
    return res
}

// Takes decimal minutes and returns "M:SS" or "M:SS.d", "M:SS.dd", etc.
// Example: decimal_pace_to_string_decimal(4.5, 0)  -> "4:30"
//          decimal_pace_to_string_decimal(3 + 59.96/60, 1) -> "4:00.0"
function decimal_pace_to_string_decimal(pace_decimal, decimals = 1){
    // guard
    if (!Number.isFinite(pace_decimal)) return String(pace_decimal);
    if (!Number.isInteger(decimals) || decimals < 0) decimals = 0;

    let minutes = Math.floor(pace_decimal);
    let seconds = (pace_decimal - minutes) * 60;

    const pow10 = 10 ** decimals;

    // Round seconds to the requested precision with epsilon to reduce FP artifacts
    let secondsRounded = Math.round((seconds + Number.EPSILON) * pow10) / pow10;

    // If rounding pushes us to 60.0, cascade to next minute
    if (secondsRounded >= 60 - 0.5 / pow10) {
        minutes += 1;
        secondsRounded = 0;
    }

    // Format seconds with leading zero(s) and fixed decimals
    if (decimals === 0) {
        const secIntStr = Math.round(secondsRounded).toString().padStart(2, '0');
        return `${minutes}:${secIntStr}`;
    } else {
        const secFixed = secondsRounded.toFixed(decimals); // e.g., "0.0", "9.5", "12.34"
        const [secInt, secFrac] = secFixed.split('.');
        const secIntPadded = secInt.padStart(2, '0');
        return `${minutes}:${secIntPadded}.${secFrac}`;
    }
}


function decimal_pace_to_hmsd(pace_decimal){
  if (!Number.isFinite(pace_decimal) || pace_decimal < 0) return null; // simple guard

  // Convert to total tenths of a second and round
  const totalTenths = Math.round(pace_decimal * 600); // 60 s/min * 10 tenths/s = 600

  const H_TENTHS = 36000; // 3600 s/hr * 10
  const M_TENTHS = 600;   // 60 s/min * 10

  const hours   = Math.floor(totalTenths / H_TENTHS);
  const remH    = totalTenths % H_TENTHS;

  const minutes = Math.floor(remH / M_TENTHS);
  const remM    = remH % M_TENTHS;

  const seconds = Math.floor(remM / 10);
  const tenth   = remM % 10;

  return { hours, minutes, seconds, tenth };
}

// use as const { hours: hh, minutes: mm, seconds: ss, tenth: d } = decimal_pace_to_hmsd(4.5);

/// sorta pyhtonic


// ROUNDED version
function decimal_pace_to_hms(pace_decimal){
  if (!Number.isFinite(pace_decimal) || pace_decimal < 0) return null; // simple guard

  // Total whole seconds, rounded (use EPSILON to curb FP artifacts)
  const totalSeconds = Math.round((pace_decimal * 60) + Number.EPSILON);

  const hours   = Math.floor(totalSeconds / 3600);
  const remH    = totalSeconds % 3600;
  const minutes = Math.floor(remH / 60);
  const seconds = remH % 60;

  return { hours, minutes, seconds };
}

// Dial setter functions for mode flipping

function setPaceDialsFromSpeed(speed_m_s) {
    // Guard against invalid values (NaN, Infinity, zero, negative)
    if (!Number.isFinite(speed_m_s) || speed_m_s <= 0) {
        // Set to default safe value (7:00/mi = 3.83176 m/s)
        speed_m_s = RUNNER_SPEED_DEFAULT;
    }

    // Convert speed to decimal minutes for current pace distance
    let pace_decimal_min = pace_distance_meters / (speed_m_s * 60);

    // Additional guard in case pace_distance_meters is invalid
    if (!Number.isFinite(pace_decimal_min) || pace_decimal_min <= 0) {
        // Default to 7:00
        pace_decimal_min = 7.0;
    }

    // Check if decimals are visible for pace input
    const pace_decimals_visible = !pace_00_button.classList.contains('is-disabled');

    if (pace_decimals_visible) {
        // Use version with tenths (unrounded)
        const { hours, minutes, seconds, tenth } = decimal_pace_to_hmsd(pace_decimal_min);
        d_pace_min_1.textContent = minutes;
        d_pace_sec_2.textContent = Math.floor(seconds / 10);
        d_pace_sec_1.textContent = seconds % 10;
        d_pace_decimal.textContent = tenth;
    } else {
        // Use rounded version without tenths
        const { hours, minutes, seconds } = decimal_pace_to_hms(pace_decimal_min);
        d_pace_min_1.textContent = minutes;
        d_pace_sec_2.textContent = Math.floor(seconds / 10);
        d_pace_sec_1.textContent = seconds % 10;
        d_pace_decimal.textContent = 0; // Set to 0 when hidden
    }
}

function setRaceDialsFromTime(time_decimal_min) {
    // Guard against invalid values (NaN, Infinity, zero, negative)
    if (!Number.isFinite(time_decimal_min) || time_decimal_min <= 0) {
        // Set to default safe value (21:45 = 21.75 minutes)
        time_decimal_min = INITIAL_RACE_TIME_MIN;
    }

    // Check if decimals are visible for race time input
    const race_decimals_visible = !race_00_button.classList.contains('is-disabled');

    let hours, minutes, seconds, tenth;

    if (race_decimals_visible) {
        // Use version with tenths (unrounded)
        ({ hours, minutes, seconds, tenth } = decimal_pace_to_hmsd(time_decimal_min));
    } else {
        // Use rounded version without tenths
        ({ hours, minutes, seconds } = decimal_pace_to_hms(time_decimal_min));
        tenth = 0; // Set to 0 when hidden
    }

    // Set hours (will be ignored if hidden)
    race_hours.textContent = hours;

    // Handle single vs double minute digits
    if (use_single_minutes_digit) {
        // Single digit mode - show total minutes in one dial
        race_min_1.textContent = minutes;
    } else {
        // Double digit mode - split into 10s and 1s
        race_min_2.textContent = Math.floor(minutes / 10);
        race_min_1.textContent = minutes % 10;
    }

    // Set seconds
    race_sec_2.textContent = Math.floor(seconds / 10);
    race_sec_1.textContent = seconds % 10;

    // Set decimal
    race_decimal.textContent = tenth;
}


// Race time adjustment

const race_hours = document.querySelector('#race-hours')
const race_hours_up = document.querySelector('#race-hours-up')
const race_hours_down = document.querySelector('#race-hours-down')

race_hours_up.addEventListener('click', () => {
  increment_minutes(race_hours,1,9);
  updateResult();
});

race_hours_down.addEventListener('click', () => {
  increment_minutes(race_hours,-1,9);
  updateResult();
});

const race_min_2 = document.querySelector('#race-min-2')
const race_min_2_up = document.querySelector('#race-min-2-up')
const race_min_2_down = document.querySelector('#race-min-2-down')

race_min_2_up.addEventListener('click', () => {
  increment_sec_digit(race_min_2,6,1);
  updateResult();
});

race_min_2_down.addEventListener('click', () => {
  increment_sec_digit(race_min_2,6,-1);
  updateResult();
});

const race_min_1 = document.querySelector('#race-min-1')
const race_min_1_up = document.querySelector('#race-min-1-up')
const race_min_1_down = document.querySelector('#race-min-1-down')

race_min_1_up.addEventListener('click', () => {
  if (use_single_minutes_digit) {
    increment_minutes_single_digit(race_min_1, 1);
  } else {
    increment_sec_digit(race_min_1,10,1); // note ok to use "sec" update on min here
  }
  updateResult();
});

race_min_1_down.addEventListener('click', () => {
  if (use_single_minutes_digit) {
    increment_minutes_single_digit(race_min_1, -1);
  } else {
    increment_sec_digit(race_min_1,10,-1);
  }
  updateResult();
});

const race_sec_2 = document.querySelector('#race-sec-2')
const race_sec_2_up = document.querySelector('#race-sec-2-up')
const race_sec_2_down = document.querySelector('#race-sec-2-down')

race_sec_2_up.addEventListener('click', () => {
  increment_sec_digit(race_sec_2,6,1);
  updateResult();
});

race_sec_2_down.addEventListener('click', () => {
  increment_sec_digit(race_sec_2,6,-1);
  updateResult();
});

const race_sec_1 = document.querySelector('#race-sec-1');
const race_sec_1_up = document.querySelector('#race-sec-1-up');
const race_sec_1_down = document.querySelector('#race-sec-1-down');

race_sec_1_up.addEventListener('click', () => {
  increment_sec_digit(race_sec_1, 10, 1);
  updateResult();
});

race_sec_1_down.addEventListener('click', () => {
  increment_sec_digit(race_sec_1, 10, -1);
  updateResult();
});

const race_decimal = document.querySelector('#race-decimal');
const race_decimal_up = document.querySelector('#race-decimal-up');
const race_decimal_down = document.querySelector('#race-decimal-down');

race_decimal_up.addEventListener('click', () => {
  increment_sec_digit(race_decimal, 10, 1);
  updateResult();
});

race_decimal_down.addEventListener('click', () => {
  increment_sec_digit(race_decimal, 10, -1);
  updateResult();
});

// Visibility toggles


// toggle race .00 visibility


const race_00_button = document.querySelector('#race-00-button')
const race_00_dial = document.querySelector("#race-decimal-container")
const race_result_00_button = document.querySelector('#race-result-00-button')

race_00_button.addEventListener('click', (e) => {
  const btn = e.currentTarget;

  // true if 'is-disabled' is now on the element (added this click)
  const wasAdded = btn.classList.toggle('is-disabled');

  // keep the dial in sync: hide when disabled
  race_00_dial.classList.toggle('hidden', wasAdded);

  if (wasAdded) {
    // on >> off (became disabled) — set race decimal to zero
    zeroOutRaceDecimal()
    deactivateRaceOutput00()
    show_race_output_decimal = false
  } else {
    // off >> on (became enabled)
    activateRaceOutput00()
    show_race_output_decimal = true
  }

  updateResult();
});


// Race result (output) .00 button
race_result_00_button.addEventListener('click', (e) => {
  const btn = e.currentTarget;

  // Try toggling the is-disabled
  const wasAdded = btn.classList.toggle('is-disabled');

  // If we ADDED DISABLED that meant we went from on >> off
  if (wasAdded) {
    // on >> off (became disabled)
    hideRace00Button()
    zeroOutRaceDecimal()
    deactivateRaceOutput00()
    show_race_output_decimal = false
  } else {
    // off >> on (became enabled)
    show_race_output_decimal = true
    activateRaceOutput00()
    showRace00Button()
  }
  updateResult();
});

function activateRaceOutput00(){
    if (race_result_00_button.classList.contains('is-disabled')){
        race_result_00_button.classList.remove('is-disabled')
    }
    updateResult();
}

function deactivateRaceOutput00(){
    if (!race_result_00_button.classList.contains('is-disabled')){
        race_result_00_button.classList.add('is-disabled')
    }
    updateResult();
}

function showRace00Button() {
    if (race_00_button.classList.contains('is-disabled')){
        race_00_dial.classList.remove('hidden')
        race_00_button.classList.remove('is-disabled')
    }
    updateResult();
}

function hideRace00Button() {
    if (!race_00_button.classList.contains('is-disabled')){
        race_00_dial.classList.add('hidden')
        race_00_button.classList.add('is-disabled')
    }
    updateResult();
}

function zeroOutRaceDecimal(){
    race_decimal.textContent = 0
    updateResult();
}

// Hours visibility control
const race_input_hh_button = document.querySelector('#race-input-hh-button');
const race_input_hh_div = document.querySelector('#race-input-00-div');
const hour_container = document.querySelector('#hour-container');

function hideRaceHours() {
    hour_container.classList.add('hidden');
    race_hours.textContent = 0;
    updateResult();
}

function showRaceHours() {
    hour_container.classList.remove('hidden');
    updateResult();
}

function hideHoursButton() {
    race_input_hh_div.classList.add('hidden');
}

function showHoursButton() {
    race_input_hh_div.classList.remove('hidden');
    // Ensure button is in disabled state when shown
    if (!race_input_hh_button.classList.contains('is-disabled')) {
        race_input_hh_button.classList.add('is-disabled');
    }
}

function activateHoursButton() {
    if (race_input_hh_button.classList.contains('is-disabled')) {
        race_input_hh_button.classList.remove('is-disabled');
    }
}

function deactivateHoursButton() {
    if (!race_input_hh_button.classList.contains('is-disabled')) {
        race_input_hh_button.classList.add('is-disabled');
    }
}

// [hh:] button event listener
race_input_hh_button.addEventListener('click', (e) => {
    const btn = e.currentTarget;

    // Toggle is-disabled class
    const wasAdded = btn.classList.toggle('is-disabled');

    if (wasAdded) {
        // on >> off (became disabled) - hide hours
        hideRaceHours();
    } else {
        // off >> on (became enabled) - show hours
        showRaceHours();
    }
});

// Minutes digit mode transitions
const second_digit_minutes = document.querySelector('#second-digit-minutes');

function switchToSingleMinuteDigit() {
    use_single_minutes_digit = true;
    // Hide 10s digit container
    second_digit_minutes.classList.add('hidden');
    // Read current total minutes from both dials
    let current_total = 10*parseInt(race_min_2.textContent) + parseInt(race_min_1.textContent);
    // Cap at 40 if needed
    current_total = Math.min(40, current_total);
    // Set the single digit to show total
    race_min_1.textContent = current_total;
}

function switchToDoubleMinuteDigit() {
    use_single_minutes_digit = false;
    // Show 10s digit container
    second_digit_minutes.classList.remove('hidden');
    // Read current value from single digit
    let current_total = parseInt(race_min_1.textContent);
    // Split into two digits
    race_min_2.textContent = Math.floor(current_total / 10);
    race_min_1.textContent = current_total % 10;
}



// Toggle pace .00 visibility
const pace_00_button = document.querySelector("#pace-00-button");
const pace_00_dial = document.querySelector("#pace-decimal-container");

pace_00_button.addEventListener('click', (e) => {
  const btn = e.currentTarget;

  // true if 'is-disabled' is now on the element (added this click)
  const wasAdded = btn.classList.toggle('is-disabled');

  // keep the dial in sync: hide when disabled
  pace_00_dial.classList.toggle('hidden', wasAdded);

  if (wasAdded) {
    // on >> off (became disabled) — set pace decmial to zero
    zeroOutPaceDecimal()
    // also set output to disabled
    deactivatePaceOutput00()
  } else {
    activatePaceOutput00()
  }
});


function show00Button() {
    if (pace_00_button.classList.contains('is-disabled')){
        pace_00_dial.classList.remove('hidden')
        pace_00_button.classList.remove('is-disabled')
    }
    updateResult();
}

// Pace output 00 button

const pace_output_00_button = document.querySelector("#pace-output-00-button");
const race_output_00_button = document.querySelector("#race-00-button");

pace_output_00_button.addEventListener('click', (e) => {
  const btn = e.currentTarget;

  // Upon clicking this button....

  // Try toggling the is-disabled 
  const wasAdded = btn.classList.toggle('is-disabled');

  
  // If we ADDED DISABLED that meant we went from on >> off
  if (wasAdded) {
    // on >> off (became disabled) — set pace decmial to zero
    hide00Button()
    zeroOutPaceDecimal()
    deactivatePaceOutput00()

    show_pace_output_decimal = false

  } else {
    // If we did not, that means we went from off >> on
    // SO THEN ENABLE AND SHOW THE pace input one too
    show_pace_output_decimal = true    
    activatePaceOutput00()
    show00Button() // this call will also activate pace input 00 button
  }
  updateResult();
});

function activatePaceOutput00(){
    if (pace_output_00_button.classList.contains('is-disabled')){
        pace_output_00_button.classList.remove('is-disabled')
    }
    updateResult();
}

function deactivatePaceOutput00(){
    if (!pace_output_00_button.classList.contains('is-disabled')){
        pace_output_00_button.classList.add('is-disabled')
    }
    updateResult();
}


function show00Button() {
    if (pace_00_button.classList.contains('is-disabled')){
        pace_00_dial.classList.remove('hidden')
        pace_00_button.classList.remove('is-disabled')
    }
    
    updateResult();
}

function hide00Button() {
    if (!pace_00_button.classList.contains('is-disabled')){
        pace_00_dial.classList.add('hidden')
        pace_00_button.classList.add('is-disabled')
    }
    
    updateResult();
}



// Pace input and output buttons (need to link!)
const pace_input_buttons = document.querySelectorAll('.pace-toggle')
const pace_input_label = document.querySelector('#pace-units')

const pace_output_buttons = document.querySelectorAll('.output-toggle')
const pace_output_label = document.querySelector('#result-pace-units')

pace_input_buttons.forEach(button => {
    button.addEventListener('click', () => processPaceSelection(button));
});
pace_output_buttons.forEach(button => {
    button.addEventListener('click', () => processPaceSelection(button));
});

const custom_input_divs = document.querySelectorAll('#custom-pace-input-container, #custom-pace-output-container')

function processPaceSelection(button){
    const desired_pace_mode = button.textContent;
    pace_mode = desired_pace_mode;
    pace_input_buttons.forEach(btn => {
        if (btn.textContent === desired_pace_mode) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    const standard_pace_distances = {
        '/mi':1609.344,
        '/km':1000,
        '/400m':400,
        '/200m':200
    }

    if (desired_pace_mode == "/400m" || desired_pace_mode == "/200m"){
        show00Button();
        activatePaceOutput00();
    }


    //if custom, show box
    if (desired_pace_mode == "custom") {
        //just show both? display none DOES cascade down
        custom_input_divs.forEach(el => el.classList.remove('hidden'));
        pace_input_label.textContent = ""
        pace_output_label.textContent = ""
        // DEAL WITH CUSTOM
        updateCustomDistance();
        pace_distance_meters = custom_pace_distance_meters
    } else {
        custom_input_divs.forEach(el => el.classList.add('hidden'));
        pace_input_label.textContent = desired_pace_mode
        pace_output_label.textContent = desired_pace_mode

        // Use lookup table
        pace_distance_meters = standard_pace_distances[desired_pace_mode]
    }

    // Set active color    
    pace_output_buttons.forEach(btn => {
        if (btn.textContent === desired_pace_mode) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    
    updateResult();
}



// Custom input pace units 
let custom_input_pace_unit_buttons = document.querySelectorAll('#custom-pace-input-unit-buttons > button')
let custom_output_pace_unit_buttons = document.querySelectorAll('#custom-pace-output-unit-buttons > button')

// Meter inputs and outputs (paces)
let custom_pace_input_row_meters = document.querySelector('#custom-pace-input-meters-row')
let custom_pace_output_row_meters = document.querySelector('#custom-pace-output-meters-row')
let custom_pace_input_meters = document.getElementById('custom-pace-input-meters');
let custom_pace_output_meters = document.getElementById('custom-pace-output-meters');

let custom_pace_input_row_yards = document.querySelector('#custom-pace-input-yards-row')
let custom_pace_output_row_yards = document.querySelector('#custom-pace-output-yards-row')
let custom_pace_input_yards = document.getElementById('custom-pace-input-yards');
let custom_pace_output_yards = document.getElementById('custom-pace-output-yards');

let custom_pace_input_row_km = document.querySelector('#custom-pace-input-km-row')
let custom_pace_output_row_km = document.querySelector('#custom-pace-output-km-row')
let custom_pace_input_km = document.getElementById('custom-pace-input-km');
let custom_pace_output_km = document.getElementById('custom-pace-output-km');

let custom_pace_input_row_mi = document.querySelector('#custom-pace-input-mi-row')
let custom_pace_output_row_mi = document.querySelector('#custom-pace-output-mi-row')
let custom_pace_input_mi = document.getElementById('custom-pace-input-mi');
let custom_pace_output_mi = document.getElementById('custom-pace-output-mi');


// Listen for change - meters input
custom_pace_input_meters.addEventListener('change', function() {
    // when meter input change, update the custom distance, update the reuslts, and also change output pace custom
    custom_pace_output_meters.value = custom_pace_input_meters.value;
    updateCustomDistance()
    updateResult()
})
// link input to output vice versa
custom_pace_output_meters.addEventListener('change', function() {
    custom_pace_input_meters.value = custom_pace_output_meters.value;
    updateCustomDistance()
    updateResult()
})

/// and do for all other pairs...not very DRY but meh
custom_pace_input_yards.addEventListener('change', function() {
    // when meter input change, update the custom distance, update the reuslts, and also change output pace custom
    custom_pace_output_yards.value = custom_pace_input_yards.value;
    updateCustomDistance()
    updateResult()
})
custom_pace_output_yards.addEventListener('change', function() {
    custom_pace_input_yards.value = custom_pace_output_yards.value;
    updateCustomDistance()
    updateResult()
})

// km
custom_pace_input_km.addEventListener('change', function() {
    // when meter input change, update the custom distance, update the reuslts, and also change output pace custom
    custom_pace_output_km.value = custom_pace_input_km.value;
    updateCustomDistance()
    updateResult()
})
custom_pace_output_km.addEventListener('change', function() {
    custom_pace_input_km.value = custom_pace_output_km.value;
    updateCustomDistance()
    updateResult()
})
// mi
custom_pace_input_mi.addEventListener('change', function() {
    // when meter input change, update the custom distance, update the reuslts, and also change output pace custom
    custom_pace_output_mi.value = custom_pace_input_mi.value;
    updateCustomDistance()
    updateResult()
})
custom_pace_output_mi.addEventListener('change', function() {
    custom_pace_input_mi.value = custom_pace_output_mi.value;
    updateCustomDistance()
    updateResult()
})


function setActiveOutputUnit(unitName) {
    const buttons = document.querySelectorAll('#custom-pace-output-unit-buttons button');
    buttons.forEach(btn => {
        btn.classList.toggle('active', btn.textContent === unitName);
    });
}

function setActiveInputUnit(unitName) {
    const buttons = document.querySelectorAll('#custom-pace-input-unit-buttons button');
    buttons.forEach(btn => {
        btn.classList.toggle('active', btn.textContent === unitName);
    });
}


// more non DRY mess
custom_input_pace_unit_buttons.forEach(button => {
    button.addEventListener('click', (e) => {
        // Remove active class from all buttons
        custom_input_pace_unit_buttons.forEach(btn => btn.classList.remove('active'));
        // Toggle the active state of the clicked button
        e.target.classList.add('active');
        
        //Set custom pace input mode to content of button (meters, km, mi)
        custom_pace_mode = button.textContent

        // Show appropriate box
        if (custom_pace_mode == "meters"){
            custom_pace_input_row_meters.classList.remove('hidden')
            custom_pace_input_row_yards.classList.add('hidden')
            custom_pace_input_row_km.classList.add('hidden')
            custom_pace_input_row_mi.classList.add('hidden')   
            
            custom_pace_output_row_meters.classList.remove('hidden')   
            custom_pace_output_row_yards.classList.add('hidden')   
            custom_pace_output_row_km.classList.add('hidden')   
            custom_pace_output_row_mi.classList.add('hidden')   

            //activate the meters output button
            setActiveOutputUnit('meters')
            
        } else if (custom_pace_mode == "yards"){
            custom_pace_input_row_meters.classList.add('hidden')
            custom_pace_input_row_yards.classList.remove('hidden')
            custom_pace_input_row_km.classList.add('hidden')
            custom_pace_input_row_mi.classList.add('hidden')  
            
            custom_pace_output_row_meters.classList.add('hidden')   
            custom_pace_output_row_yards.classList.remove('hidden')   
            custom_pace_output_row_km.classList.add('hidden')   
            custom_pace_output_row_mi.classList.add('hidden')   

            setActiveOutputUnit('yards')
        } else if (custom_pace_mode == "km") {
            custom_pace_input_row_meters.classList.add('hidden')
            custom_pace_input_row_yards.classList.add('hidden')
            custom_pace_input_row_km.classList.remove('hidden')
            custom_pace_input_row_mi.classList.add('hidden')
            
            custom_pace_output_row_meters.classList.add('hidden')   
            custom_pace_output_row_yards.classList.add('hidden')   
            custom_pace_output_row_km.classList.remove('hidden')   
            custom_pace_output_row_mi.classList.add('hidden')  

            setActiveOutputUnit('km')
        } else {
            // == "mi"
            custom_pace_input_row_meters.classList.add('hidden')
            custom_pace_input_row_yards.classList.add('hidden')
            custom_pace_input_row_km.classList.add('hidden')
            custom_pace_input_row_mi.classList.remove('hidden')
            
            custom_pace_output_row_meters.classList.add('hidden')   
            custom_pace_output_row_yards.classList.add('hidden')   
            custom_pace_output_row_km.classList.add('hidden')   
            custom_pace_output_row_mi.classList.remove('hidden')  

            setActiveOutputUnit('mi')
        }
        
        updateCustomDistance()
        updateResult();
        
    });
});

// Output...
custom_output_pace_unit_buttons.forEach(button => {
    button.addEventListener('click', (e) => {
        // Remove active class from all buttons
        custom_output_pace_unit_buttons.forEach(btn => btn.classList.remove('active'));
        // Toggle the active state of the clicked button
        e.target.classList.add('active');
        
        //Set custom pace input mode to content of button (meters, km, mi)
        custom_pace_mode = button.textContent

        // Show appropriate box
        if (custom_pace_mode == "meters"){
            custom_pace_input_row_meters.classList.remove('hidden')
            custom_pace_input_row_yards.classList.add('hidden')
            custom_pace_input_row_km.classList.add('hidden')
            custom_pace_input_row_mi.classList.add('hidden')   
            
            custom_pace_output_row_meters.classList.remove('hidden')   
            custom_pace_output_row_yards.classList.add('hidden')   
            custom_pace_output_row_km.classList.add('hidden')   
            custom_pace_output_row_mi.classList.add('hidden')   

            //activate the meters output button
            setActiveInputUnit('meters')
            
        } else if (custom_pace_mode == "yards"){
            custom_pace_input_row_meters.classList.add('hidden')
            custom_pace_input_row_yards.classList.remove('hidden')
            custom_pace_input_row_km.classList.add('hidden')
            custom_pace_input_row_mi.classList.add('hidden')  
            
            custom_pace_output_row_meters.classList.add('hidden')   
            custom_pace_output_row_yards.classList.remove('hidden')   
            custom_pace_output_row_km.classList.add('hidden')   
            custom_pace_output_row_mi.classList.add('hidden')   

            setActiveInputUnit('yards')
        } else if (custom_pace_mode == "km") {
            custom_pace_input_row_meters.classList.add('hidden')
            custom_pace_input_row_yards.classList.add('hidden')
            custom_pace_input_row_km.classList.remove('hidden')
            custom_pace_input_row_mi.classList.add('hidden')
            
            custom_pace_output_row_meters.classList.add('hidden')   
            custom_pace_output_row_yards.classList.add('hidden')   
            custom_pace_output_row_km.classList.remove('hidden')   
            custom_pace_output_row_mi.classList.add('hidden')  

            setActiveInputUnit('km')
        } else {
            // == "mi"
            custom_pace_input_row_meters.classList.add('hidden')
            custom_pace_input_row_yards.classList.add('hidden')
            custom_pace_input_row_km.classList.add('hidden')
            custom_pace_input_row_mi.classList.remove('hidden')
            
            custom_pace_output_row_meters.classList.add('hidden')   
            custom_pace_output_row_yards.classList.add('hidden')   
            custom_pace_output_row_km.classList.add('hidden')   
            custom_pace_output_row_mi.classList.remove('hidden')  

            setActiveInputUnit('mi')
        }
        
        updateCustomDistance()
        updateResult();
        
    });
});




function updateCustomDistance(){
    let newValue;

    if (custom_pace_mode == "meters"){
        newValue = custom_pace_input_meters.valueAsNumber;
    } else if (custom_pace_mode == "yards"){
        newValue = custom_pace_input_yards.valueAsNumber / 1.094;
    } else if (custom_pace_mode == "km") {
        newValue = custom_pace_input_km.valueAsNumber * 1000;
    } else if (custom_pace_mode == "mi"){
        newValue = custom_pace_input_mi.valueAsNumber * 1609.344;
    }

    // Validate the new value (must be finite and positive)
    if (Number.isFinite(newValue) && newValue > 0) {
        custom_pace_distance_meters = newValue;
    } else {
        // Invalid input - keep previous valid value
        console.warn('Invalid custom pace distance input, keeping previous value');
        // Optionally: reset input field to show the current valid value
        // This prevents the user from seeing an invalid value in the field
        if (custom_pace_mode == "meters"){
            custom_pace_input_meters.value = custom_pace_distance_meters;
            custom_pace_output_meters.value = custom_pace_distance_meters;
        } else if (custom_pace_mode == "yards"){
            const yards = custom_pace_distance_meters * 1.094;
            custom_pace_input_yards.value = yards;
            custom_pace_output_yards.value = yards;
        } else if (custom_pace_mode == "km") {
            const km = custom_pace_distance_meters / 1000;
            custom_pace_input_km.value = km;
            custom_pace_output_km.value = km;
        } else if (custom_pace_mode == "mi"){
            const mi = custom_pace_distance_meters / 1609.344;
            custom_pace_input_mi.value = mi;
            custom_pace_output_mi.value = mi;
        }
    }

    if (pace_mode == "custom"){
        pace_distance_meters = custom_pace_distance_meters;
    }
}


function setPaceInput(button){
    pace_mode = button.textContent;

    // Need to cross-link the pace mode buttons to the pace output buttons

}

function setPaceOutput(button){
    // Need to cross-link the pace mode buttons to the pace output buttons

}



// Race distance selection


const race_distance_buttons = document.querySelectorAll(".race-button")
const race_custom_input_container = document.querySelector('#custom-race-input-container')


race_distance_buttons.forEach(button => {
    button.addEventListener('click', (e) => {
        // Remove active class from all buttons
        race_distance_buttons.forEach(btn => btn.classList.remove('active'));
        // Toggle the active state of the clicked button
        e.target.classList.add('active');
        
        // Show / hide if custom
        if (button.textContent == "Custom") {
            race_custom_input_container.classList.remove('hidden')
        } else {
            race_custom_input_container.classList.add('hidden')
        }        
        setRaceInput(button);
    });
});


const race_category_buttons = document.querySelectorAll('.category-button')

race_category_buttons.forEach(button => {
    button.addEventListener('click', (e) => {
        // Remove active class from all category buttons
        race_category_buttons.forEach(btn => btn.classList.remove('active'))
        e.target.classList.add('active')

        // Get the category and lookup valid distances
        const category = e.target.textContent.trim()
        const validDistances = race_categories[category]
        
        // Show/hide distance buttons based on category
        race_distance_buttons.forEach(distBtn => {
            const distanceName = distBtn.textContent.trim()
            if (validDistances.includes(distanceName)) {
                distBtn.classList.remove('hidden')
            } else {
                distBtn.classList.add('hidden')
            }
        })
    })
})



// Show/hide correct boxes for custom race distance

const custom_race_distance_unit_buttons = document.querySelectorAll(".custom-race-unit-toggle")


// meters, km, mi
const custom_race_input_meters = document.querySelector("#custom-race-input-meters")
const custom_race_input_km = document.querySelector("#custom-race-input-km")
const custom_race_input_mi = document.querySelector("#custom-race-input-mi")


const custom_race_input_value_meters = document.querySelector('#custom-race-meters')
const custom_race_input_value_km = document.querySelector('#custom-race-km')
const custom_race_input_value_mi = document.querySelector('#custom-race-mi')


// need to attach an update call on value change
custom_race_input_value_meters.addEventListener('change', function() {
    // when input changes, update custom text, also chang ecustom race distance and set distance to it
    updateCustomRaceDistance()
    updateResult()
})
custom_race_input_value_km.addEventListener('change', function() {
    // when input changes, update custom text, also chang ecustom race distance and set distance to it
    updateCustomRaceDistance()
    updateResult()
})

custom_race_input_value_mi.addEventListener('change', function() {
    // when input changes, update custom text, also chang ecustom race distance and set distance to it
    updateCustomRaceDistance()
    updateResult()
})



custom_race_distance_unit_buttons.forEach(button => {
    button.addEventListener('click', (e) => {
        // Remove active class from all
        custom_race_distance_unit_buttons.forEach(btn => btn.classList.remove('active'));
        // Toggle active state on
        e.target.classList.add('active');
        // Register button text as current custom race mode
        custom_race_distance_units = button.textContent;
        updateCustomRaceDistance()

        // show/hide appropriate container
        if (custom_race_distance_units == "meters"){
            custom_race_input_meters.classList.remove('hidden')
            custom_race_input_km.classList.add('hidden')
            custom_race_input_mi.classList.add('hidden')
            // read custom race distance in meters

        } else if (custom_race_distance_units == "km") {
            custom_race_input_meters.classList.add('hidden')
            custom_race_input_km.classList.remove('hidden')
            custom_race_input_mi.classList.add('hidden')
        } else if (custom_race_distance_units == "mi"){
            custom_race_input_meters.classList.add('hidden')
            custom_race_input_km.classList.add('hidden')
            custom_race_input_mi.classList.remove('hidden')
        }

        updateResult();
    })
})

let custom_race_distance_text = "500 meters"

function updateCustomRaceDistance(){
    let newValue;
    let inputValue;

    if (custom_race_distance_units == "meters"){
        inputValue = custom_race_input_value_meters.valueAsNumber;
        newValue = inputValue;
    } else if (custom_race_distance_units == "km"){
        inputValue = custom_race_input_value_km.valueAsNumber;
        newValue = inputValue * 1000;
    } else if (custom_race_distance_units == "mi"){
        inputValue = custom_race_input_value_mi.valueAsNumber;
        newValue = inputValue * 1609.344;
    }

    // Validate the new value (must be finite and positive)
    if (Number.isFinite(newValue) && newValue > 0) {
        custom_race_distance_meters = newValue;

        // Set the display text based on units
        if (custom_race_distance_units == "meters"){
            custom_race_distance_text = `${inputValue.toFixed(0)} meters`;
        } else if (custom_race_distance_units == "km"){
            custom_race_distance_text = `${inputValue.toFixed(2)} km`;
        } else if (custom_race_distance_units == "mi"){
            custom_race_distance_text = `${inputValue.toFixed(2)} mi`;
        }
    } else {
        // Invalid input - keep previous valid value and reset input field
        console.warn('Invalid custom race distance input, keeping previous value');

        // Reset input field to show the current valid value
        if (custom_race_distance_units == "meters"){
            custom_race_input_value_meters.value = custom_race_distance_meters;
        } else if (custom_race_distance_units == "km"){
            custom_race_input_value_km.value = custom_race_distance_meters / 1000;
        } else if (custom_race_distance_units == "mi"){
            custom_race_input_value_mi.value = custom_race_distance_meters / 1609.344;
        }
    }

    race_distance_meters = custom_race_distance_meters; // For pace computations
    race_text.textContent = custom_race_distance_text;
}


// Set text for when people click custom race distance -- depends on units! 

let race_text = document.querySelector('#race-dist-text')


function setRaceInput(button){

    race_distance = button.textContent;

    // Distances that should auto-enable .00 button (one mile and below)
    const short_races = ['400m', '600m', '800m', '1000m', '1200m', '1500m', '1600m', '1 mi'];

    // Hours categorization
    const no_hours_races = ['400m', '600m', '800m', '1000m', '1200m', '1600m', '1 mi',
                            '3000m', '3200m', '2 mi', '4 km', '5 km', '6 km'];
    const optional_hours_races = ['8 km', '5 mi', '10 km', '12 km', 'Custom'];
    const always_hours_races = ['15 km', '10 mi', '20 km', 'HM', 'Marathon'];

    if (button.textContent == "Custom"){
        //race_text.textContent == getCustomRaceName()
        updateCustomRaceDistance()
    } else if (button.textContent == "HM") {
        race_text.textContent = "the half marathon"
        race_distance_meters = race_distance_lookup["HM"]
    } else if (button.textContent == "Marathon") {
        race_text.textContent = "the marathon"
        race_distance_meters = race_distance_lookup["Marathon"]
    } else {
        race_text.textContent = button.textContent
        race_distance_meters = race_distance_lookup[button.textContent]
    }

    // Auto-enable .00 button for short races
    if (short_races.includes(race_distance)) {
        showRace00Button();
        activateRaceOutput00();
        show_race_output_decimal = true;
    }

    // Handle hours visibility based on race distance
    if (no_hours_races.includes(race_distance)) {
        // Category A: No hours at all
        race_hours_mode = "hidden";
        hideRaceHours();
        hideHoursButton();
    } else if (optional_hours_races.includes(race_distance)) {
        // Category B: Optional hours with [hh:] button
        race_hours_mode = "optional";
        // Only hide hours if button is currently disabled, otherwise respect user's choice
        if (race_input_hh_button.classList.contains('is-disabled')) {
            hideRaceHours();
        }
        showHoursButton();
    } else if (always_hours_races.includes(race_distance)) {
        // Category C: Always show hours
        race_hours_mode = "always-shown";
        showRaceHours();
        hideHoursButton();
    }

    // Handle minutes digit mode based on race distance
    // Single-digit mode for races ≤1 mile
    const single_digit_races = ['400m', '600m', '800m', '1000m', '1200m', '1600m', '1 mi'];

    if (single_digit_races.includes(race_distance) && !use_single_minutes_digit) {
        // Switching TO single-digit mode
        switchToSingleMinuteDigit();
    } else if (!single_digit_races.includes(race_distance) && use_single_minutes_digit) {
        // Switching FROM single-digit mode
        switchToDoubleMinuteDigit();
    }

    updateResult();
}




// Flip button toggle

const flip_button = document.querySelector('#pace-race-flip')

flip_button.addEventListener('click', (e) => {
    e.currentTarget.classList.toggle('flipped');
    flipRacePaceMode();
})

const pace_input_box = document.querySelector('#pace-input-box')
const race_input_box = document.querySelector('#race-input-box')

const pace_output_box = document.querySelector('#pace-output-box')
const race_output_box = document.querySelector('#race-output-box')


function flipRacePaceMode(){
    if (calc_mode == "race-to-pace"){
        // BEFORE FLIP: We're in race-to-pace mode, pace is the output
        // Capture the calculated pace output (speed in m/s)
        const pace_output = last_calculated_pace_m_s;

        // DO THE FLIP
        calc_mode = "pace-to-race"
        // In pace to race mode, INPUT is pace...
        pace_input_box.classList.remove('hidden')
        race_input_box.classList.add('hidden')
        // ...and OUTPUT is race
        pace_output_box.classList.add('hidden');
        race_output_box.classList.remove('hidden')

        // AFTER FLIP: Set pace input dials to the previous output
        setPaceDialsFromSpeed(pace_output);

    } else {
        // BEFORE FLIP: We're in pace-to-race mode, race time is the output
        // Capture the calculated race time output (decimal minutes)
        const race_time_output = last_calculated_race_time_min;

        // DO THE FLIP
        calc_mode = "race-to-pace"
        // in race to pace mode, INPUT is race
        pace_input_box.classList.add('hidden')
        race_input_box.classList.remove('hidden')
        // and OUTPUT is pace
        pace_output_box.classList.remove('hidden')
        race_output_box.classList.add('hidden');

        // AFTER FLIP: Set race time input dials to the previous output
        setRaceDialsFromTime(race_time_output);
    }
    updateResult();
}


const pace_output_text = document.querySelector('#convert-res')

const race_output_text = document.querySelector('#convert-res-race-time')

/**
 * Checks if a calculated value is invalid (0, NaN, Infinity, null, negative)
 * Returns true if invalid
 */
function isInvalidResult(value) {
    return value === null ||
           value === undefined ||
           isNaN(value) ||
           !isFinite(value) ||
           value <= 0;
}

function calculatePaceAndRace(){
    if (calc_mode == "pace-to-race"){
        //we want to know if you run at input_m_s, for race_distance_meters, what is your race time?
        let calc_race_time_min = race_distance_meters / (60*input_m_s);

        // Check for invalid result (division by zero, NaN, etc.)
        if (isInvalidResult(calc_race_time_min)) {
            race_output_text.textContent = "🤔";
            return; // Exit early
        }

        // Store for mode flipping
        last_calculated_race_time_min = calc_race_time_min;

        // Then call a function to turn race time in minutes into a correctly formatted string

        // it should probably return hh mm ss . d and the actual string based on the rules

        //since we need to also set the dials (hidden in this mode)

        // Thne set theoutput display AND the dials


        // xx

        const return_decimals = !race_output_00_button.classList.contains('is-disabled')

        let calc_h, calc_mm, calc_ss, calc_d;  // declare in outer scope

        let race_output_string

        if (show_race_output_decimal){

        ({ hours: calc_h, minutes: calc_mm, seconds: calc_ss, tenth: calc_d } =
            decimal_pace_to_hmsd(calc_race_time_min)); // actually fine, it is a "pace" for whole race dsitance

            if (calc_h == 0 & calc_mm != 0){
                race_output_string = `${calc_mm}:${String(calc_ss).padStart(2,'0')}.${calc_d}`
            } else if (calc_h == 0 & calc_mm == 0) {
                race_output_string = `${String(calc_ss).padStart(2,'0')}.${calc_d}`
            } else {
                // else you have hours for sure
                race_output_string = `${calc_h}:${String(calc_mm).padStart(2,'0')}:${String(calc_ss).padStart(2,'0')}.${calc_d}`
                // pad zero for minutes if needed
            }
        } else {
            ({ hours: calc_h, minutes: calc_mm, seconds: calc_ss } = decimal_pace_to_hms(calc_race_time_min));
            // ditto, iss "pace" for hwole race dstiance
            
            calc_d = 0; // or undefined, your choice

            if (calc_h == 0 & calc_mm != 0){
                // note we are NOT paddnig start
                race_output_string = `${calc_mm}:${String(calc_ss).padStart(2,'0')}`
                //mm:ss
            } else if (calc_h == 0 & calc_mm == 0) {
                race_output_string = `${String(calc_ss).padStart(2,'0')}`
                //ss only
            } else {
                // else you have hh:mm:ss
                race_output_string = `${calc_h}:${String(calc_mm).padStart(2,'0')}:${String(calc_ss).padStart(2,'0')}`
                // pad zero for minutes if needed
            }


        }

        race_output_text.textContent = race_output_string



    } else {
        //calc-mode == "race-to-pace"

        // we want to know what pace is required per split, knowing race time
        let calc_race_pace_m_s = race_distance_meters / (60*race_time_minutes)

        // Check for invalid result (division by zero, NaN, etc.)
        if (isInvalidResult(calc_race_pace_m_s)) {
            pace_output_text.textContent = "🤔";
            return; // Exit early
        }

        // Store for mode flipping
        last_calculated_pace_m_s = calc_race_pace_m_s;

        // convert to decimal minutes required, knowing pace_distance_meters

        let calc_output_pace_min = pace_distance_meters/calc_race_pace_m_s/60
        // This is in minutes per (unit of split)

        // Now format to mm:ss.0 with .0 optional

        // use decimal_pace_to_string() OR deciaml_pace_to_string_decimal

        // { hours: hh, minutes: mm, seconds: ss, tenth: d } = decimal_pace_to_hmsd(4.5);

        // Return decimals if the 00 button is NOT disabled (meaning, it is enabled)
        const return_decimals = !pace_output_00_button.classList.contains('is-disabled')

        let calc_h, calc_mm, calc_ss, calc_d;  // declare in outer scope

        let pace_output_string

        if (return_decimals){

        ({ hours: calc_h, minutes: calc_mm, seconds: calc_ss, tenth: calc_d } =
            decimal_pace_to_hmsd(calc_output_pace_min));

            if (calc_h == 0 & calc_mm != 0){
                pace_output_string = `${calc_mm}:${String(calc_ss).padStart(2,'0')}.${calc_d}`
            } else if (calc_h == 0 & calc_mm == 0) {
                pace_output_string = `${String(calc_ss).padStart(2,'0')}.${calc_d}`
            } else {
                // else you have hours for sure
                pace_output_string = `${calc_h}:${String(calc_mm).padStart(2,'0')}:${String(calc_ss).padStart(2,'0')}.${calc_d}`
                // pad zero for minutes if needed
            }
        } else {
            ({ hours: calc_h, minutes: calc_mm, seconds: calc_ss } = decimal_pace_to_hms(calc_output_pace_min));
            
            calc_d = 0; // or undefined, your choice

            if (calc_h == 0 & calc_mm != 0){
                pace_output_string = `${calc_mm}:${String(calc_ss).padStart(2,'0')}`
            } else if (calc_h == 0 & calc_mm == 0) {
                pace_output_string = `${String(calc_ss).padStart(2,'0')}`
            } else {
                // else you have hours and we want hh:mm:ss
                pace_output_string = `${calc_h}:${String(calc_mm).padStart(2,'0')}:${String(calc_ss).padStart(2,'0')}`
                // pad zero for minutes and seconds if needed
            }

        }

        pace_output_text.textContent = pace_output_string
        // update the actual text


    }
}


function updateResult(){

    readCurrentPace()
    readCurrentRaceTime()

    calculatePaceAndRace()

    // Save state to cookie after every update
    saveStateToCookie();
    console.log('****')
    console.log(document.cookie)
}

// ============================================================================
// COOKIE MANAGEMENT
// ============================================================================

/**
 * Helper to get currently active race category
 */
function getCurrentRaceCategory() {
    const activeButton = document.querySelector('.race-category-button.active');
    return activeButton ? activeButton.textContent.trim() : 'All';
}

/**
 * Saves current calculator state to cookie
 * Expires in 1 year (365 days)
 */
function saveStateToCookie() {
    const state = {
        version: 1,
        calc_mode: calc_mode,
        race_distance: race_distance,
        pace_mode: pace_mode,
        race_category: getCurrentRaceCategory(),
        show_pace_decimal: show_pace_output_decimal,
        show_race_decimal: show_race_output_decimal,
        custom_pace: {
            mode: custom_pace_mode,
            distance_meters: custom_pace_distance_meters,
            values: {
                meters: parseFloat(custom_pace_input_meters.value) || INITIAL_CUSTOM_PACE_METERS,
                yards: parseFloat(custom_pace_input_yards.value) || INITIAL_CUSTOM_PACE_YARDS,
                km: parseFloat(custom_pace_input_km.value) || INITIAL_CUSTOM_PACE_KM,
                mi: parseFloat(custom_pace_input_mi.value) || INITIAL_CUSTOM_PACE_MI
            }
        },
        custom_race: {
            mode: custom_race_distance_units,
            distance_meters: custom_race_distance_meters,
            values: {
                meters: parseFloat(custom_race_input_value_meters.value) || INITIAL_CUSTOM_RACE_METERS,
                km: parseFloat(custom_race_input_value_km.value) || INITIAL_CUSTOM_RACE_KM,
                mi: parseFloat(custom_race_input_value_mi.value) || INITIAL_CUSTOM_RACE_MI
            }
        },
        pace_input: {
            min: parseInt(d_pace_min_1.textContent) || 0,
            sec_2: parseInt(d_pace_sec_2.textContent) || 0,
            sec_1: parseInt(d_pace_sec_1.textContent) || 0,
            decimal: parseInt(d_pace_decimal.textContent) || 0
        },
        race_input: {
            hours: parseInt(race_hours.textContent) || 0,
            min_2: parseInt(race_min_2.textContent) || 0,
            min_1: parseInt(race_min_1.textContent) || 0,
            sec_2: parseInt(race_sec_2.textContent) || 0,
            sec_1: parseInt(race_sec_1.textContent) || 0,
            decimal: parseInt(race_decimal.textContent) || 0
        }
    };

    try {
        const json = JSON.stringify(state);
        const expires = new Date();
        expires.setFullYear(expires.getFullYear() + 1); // 1 year from now

        document.cookie = `racePaceCalc=${encodeURIComponent(json)}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
        console.log('State saved to cookie');
    } catch (e) {
        console.warn('Failed to save state to cookie:', e);
    }
}

/**
 * Loads calculator state from cookie
 * Returns null if cookie doesn't exist or is invalid
 */
function loadStateFromCookie() {
    const cookies = document.cookie.split(';');

    for (let cookie of cookies) {
        const [name, value] = cookie.trim().split('=');
        if (name === 'racePaceCalc') {
            try {
                const state = JSON.parse(decodeURIComponent(value));

                // Version check for future migrations
                if (state.version !== 1) {
                    console.warn('Cookie version mismatch, using defaults');
                    return null;
                }

                console.log('State loaded from cookie');
                return state;
            } catch (e) {
                console.error('Failed to parse cookie:', e);
                return null;
            }
        }
    }

    return null;
}

/**
 * Deletes the calculator state cookie
 */
function clearStateCookie() {
    document.cookie = 'racePaceCalc=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    console.log('Cookie cleared');
}

// ============================================================================
// INITIALIZATION FUNCTIONS
// ============================================================================

/**
 * Sets all calculator state variables to their default values.
 * This function can be called by:
 * 1. initializeCalculator() on page load
 * 2. Reset button handler (to be implemented)
 * 3. Cookie loader (when no saved preferences exist)
 */
function setDefaultState() {
    // Mode & distance
    calc_mode = INITIAL_CALC_MODE;
    race_distance = INITIAL_RACE_DISTANCE;
    pace_mode = INITIAL_PACE_MODE;

    // Speed & time
    input_m_s = RUNNER_SPEED_DEFAULT; // 7:00/mi
    race_time_minutes = INITIAL_RACE_TIME_MIN; // 21:45 (21.75 minutes)

    // Display settings
    show_pace_output_decimal = INITIAL_PACE_DECIMALS_VISIBLE;
    show_race_output_decimal = INITIAL_RACE_DECIMALS_VISIBLE;

    // Custom pace settings
    custom_pace_mode = INITIAL_CUSTOM_PACE_MODE;
    custom_pace_distance_meters = INITIAL_CUSTOM_PACE_METERS; // Will be recalculated

    // Custom race settings
    custom_race_distance_units = INITIAL_CUSTOM_RACE_MODE;
    custom_race_distance_meters = INITIAL_CUSTOM_RACE_METERS; // Will be recalculated

    // Race distance in meters (from lookup table)
    race_distance_meters = race_distance_lookup[INITIAL_RACE_DISTANCE];

    // Pace distance in meters (based on pace mode)
    if (INITIAL_PACE_MODE === "/mi") {
        pace_distance_meters = 1609.344;
    } else if (INITIAL_PACE_MODE === "/km") {
        pace_distance_meters = 1000;
    } else if (INITIAL_PACE_MODE === "/400m") {
        pace_distance_meters = 400;
    } else if (INITIAL_PACE_MODE === "/200m") {
        pace_distance_meters = 200;
    }

    // Hours and minutes modes will be determined based on race distance
    // (set in initializeCalculator)
}

/**
 * Loads calculator state from a saved state object (from cookie)
 * Similar to setDefaultState() but uses saved values instead of constants
 */
function loadStateFromObject(state) {
    // Set global state variables
    calc_mode = state.calc_mode;
    race_distance = state.race_distance;
    pace_mode = state.pace_mode;
    show_pace_output_decimal = state.show_pace_decimal;
    show_race_output_decimal = state.show_race_decimal;

    // Custom settings
    custom_pace_mode = state.custom_pace.mode;
    custom_pace_distance_meters = state.custom_pace.distance_meters;
    custom_race_distance_units = state.custom_race.mode;
    custom_race_distance_meters = state.custom_race.distance_meters;

    // Set custom input values (all units, even if hidden)
    custom_pace_input_meters.value = state.custom_pace.values.meters;
    custom_pace_output_meters.value = state.custom_pace.values.meters;
    custom_pace_input_yards.value = state.custom_pace.values.yards;
    custom_pace_output_yards.value = state.custom_pace.values.yards;
    custom_pace_input_km.value = state.custom_pace.values.km;
    custom_pace_output_km.value = state.custom_pace.values.km;
    custom_pace_input_mi.value = state.custom_pace.values.mi;
    custom_pace_output_mi.value = state.custom_pace.values.mi;

    custom_race_input_value_meters.value = state.custom_race.values.meters;
    custom_race_input_value_km.value = state.custom_race.values.km;
    custom_race_input_value_mi.value = state.custom_race.values.mi;

    // Set dial positions
    d_pace_min_1.textContent = state.pace_input.min;
    d_pace_sec_2.textContent = state.pace_input.sec_2;
    d_pace_sec_1.textContent = state.pace_input.sec_1;
    d_pace_decimal.textContent = state.pace_input.decimal;

    race_hours.textContent = state.race_input.hours;
    race_min_2.textContent = state.race_input.min_2;
    race_min_1.textContent = state.race_input.min_1;
    race_sec_2.textContent = state.race_input.sec_2;
    race_sec_1.textContent = state.race_input.sec_1;
    race_decimal.textContent = state.race_input.decimal;

    // Derive race distance in meters (validate it exists)
    if (race_distance === "Custom") {
        // For custom race, use the saved custom_race_distance_meters
        race_distance_meters = custom_race_distance_meters;
    } else if (race_distance_lookup[race_distance]) {
        race_distance_meters = race_distance_lookup[race_distance];
    } else {
        console.warn(`Race distance "${race_distance}" not found, using default`);
        race_distance = INITIAL_RACE_DISTANCE;
        race_distance_meters = race_distance_lookup[INITIAL_RACE_DISTANCE];
    }

    // Derive pace distance in meters
    if (pace_mode === "/mi") {
        pace_distance_meters = 1609.344;
    } else if (pace_mode === "/km") {
        pace_distance_meters = 1000;
    } else if (pace_mode === "/400m") {
        pace_distance_meters = 400;
    } else if (pace_mode === "/200m") {
        pace_distance_meters = 200;
    } else if (pace_mode === "custom") {
        pace_distance_meters = custom_pace_distance_meters;
    }

    // Read input values from dials to set input_m_s and race_time_minutes
    readCurrentPace();
    readCurrentRaceTime();
}

/**
 * Initializes the calculator with default values on page load.
 * Checks for saved state in cookie first, falls back to defaults if not found.
 */
function initializeCalculator() {
    console.log('===== Initializing Calculator =====');

    // Try to load state from cookie
    const savedState = loadStateFromCookie();

    if (savedState) {
        console.log('Loading state from cookie...');
        loadStateFromObject(savedState);

        // Note: loadStateFromObject already sets dials and state variables
        // We skip default dial setup and go straight to UI configuration
    } else {
        console.log('No saved state, using defaults...');

        // 1. Set all state variables to defaults
        setDefaultState();

        // 2. Set pace input dial values (7:00/mi default)
        d_pace_min_1.textContent = 7;
        d_pace_sec_2.textContent = 0;
        d_pace_sec_1.textContent = 0;
        d_pace_decimal.textContent = 0;

        // 3. Set race input dial values (21:45 default)
        race_hours.textContent = 0;
        race_min_2.textContent = 2; // 21 minutes
        race_min_1.textContent = 1;
        race_sec_2.textContent = 4; // 45 seconds
        race_sec_1.textContent = 5;
        race_decimal.textContent = 0;
    }

    // 4. Set all custom input values (only if using defaults, not from cookie)
    if (!savedState) {
        // Pace custom inputs
        custom_pace_input_meters.value = INITIAL_CUSTOM_PACE_METERS;
        custom_pace_output_meters.value = INITIAL_CUSTOM_PACE_METERS;
        custom_pace_input_yards.value = INITIAL_CUSTOM_PACE_YARDS;
        custom_pace_output_yards.value = INITIAL_CUSTOM_PACE_YARDS;
        custom_pace_input_km.value = INITIAL_CUSTOM_PACE_KM;
        custom_pace_output_km.value = INITIAL_CUSTOM_PACE_KM;
        custom_pace_input_mi.value = INITIAL_CUSTOM_PACE_MI;
        custom_pace_output_mi.value = INITIAL_CUSTOM_PACE_MI;

        // Race custom inputs
        custom_race_input_value_meters.value = INITIAL_CUSTOM_RACE_METERS;
        custom_race_input_value_km.value = INITIAL_CUSTOM_RACE_KM;
        custom_race_input_value_mi.value = INITIAL_CUSTOM_RACE_MI;

        // Recalculate custom distances in meters based on selected units
        if (custom_pace_mode === "meters") {
            custom_pace_distance_meters = INITIAL_CUSTOM_PACE_METERS;
        } else if (custom_pace_mode === "yards") {
            custom_pace_distance_meters = INITIAL_CUSTOM_PACE_YARDS / 1.094;
        } else if (custom_pace_mode === "km") {
            custom_pace_distance_meters = INITIAL_CUSTOM_PACE_KM * 1000;
        } else if (custom_pace_mode === "mi") {
            custom_pace_distance_meters = INITIAL_CUSTOM_PACE_MI * 1609.344;
        }

        if (custom_race_distance_units === "meters") {
            custom_race_distance_meters = INITIAL_CUSTOM_RACE_METERS;
        } else if (custom_race_distance_units === "km") {
            custom_race_distance_meters = INITIAL_CUSTOM_RACE_KM * 1000;
        } else if (custom_race_distance_units === "mi") {
            custom_race_distance_meters = INITIAL_CUSTOM_RACE_MI * 1609.344;
        }
    }

    // 5. Set active button states based on CURRENT state (not INITIAL constants)
    // Pace buttons (input and output)
    pace_input_buttons.forEach(btn => {
        if (btn.textContent === pace_mode) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    pace_output_buttons.forEach(btn => {
        if (btn.textContent === pace_mode) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Race distance buttons
    race_distance_buttons.forEach(btn => {
        if (btn.textContent === race_distance) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    }); 

    // Race category buttons (use saved state if available, otherwise default)
    const targetCategory = savedState ? savedState.race_category : INITIAL_RACE_CATEGORY;
    race_category_buttons.forEach(btn => {
        if (btn.textContent.trim() === targetCategory) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Custom pace unit buttons
    custom_input_pace_unit_buttons.forEach(btn => {
        if (btn.textContent === custom_pace_mode) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    custom_output_pace_unit_buttons.forEach(btn => {
        if (btn.textContent === custom_pace_mode) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Custom race unit buttons
    custom_race_distance_unit_buttons.forEach(btn => {
        if (btn.textContent === custom_race_distance_units) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // 6. Show/hide input/output boxes based on calc_mode
    if (calc_mode === "race-to-pace") {
        // INPUT is race time
        pace_input_box.classList.add('hidden');
        race_input_box.classList.remove('hidden');
        // OUTPUT is pace
        pace_output_box.classList.remove('hidden');
        race_output_box.classList.add('hidden');
    } else {
        // INPUT is pace
        pace_input_box.classList.remove('hidden');
        race_input_box.classList.add('hidden');
        // OUTPUT is race time
        pace_output_box.classList.add('hidden');
        race_output_box.classList.remove('hidden');
    }

    // 7. Determine hours visibility based on CURRENT race distance
    // Replicate the logic from setRaceInput()
    const no_hours_races = ['400m', '600m', '800m', '1000m', '1200m', '1600m', '1 mi',
                            '3000m', '3200m', '2 mi', '4 km', '5 km', '6 km'];
    const optional_hours_races = ['8 km', '5 mi', '10 km', '12 km', 'Custom'];
    const always_hours_races = ['15 km', '10 mi', '20 km', 'HM', 'Marathon'];

    if (no_hours_races.includes(race_distance)) {
        race_hours_mode = "hidden";
        hour_container.classList.add('hidden');
        race_input_hh_div.classList.add('hidden');
        // Don't set hours to 0 here if loading from cookie (already set)
        if (!savedState) {
            race_hours.textContent = 0;
        }
    } else if (optional_hours_races.includes(race_distance)) {
        race_hours_mode = "optional";
        // If loading from cookie, respect saved hours visibility
        // Otherwise start hidden
        if (!savedState) {
            hour_container.classList.add('hidden');
            race_input_hh_button.classList.add('is-disabled');
        } else {
            // Set hours visibility based on whether hours value is non-zero
            if (parseInt(race_hours.textContent) > 0) {
                hour_container.classList.remove('hidden');
                race_input_hh_button.classList.remove('is-disabled');
            } else {
                hour_container.classList.add('hidden');
                race_input_hh_button.classList.add('is-disabled');
            }
        }
        race_input_hh_div.classList.remove('hidden');
    } else if (always_hours_races.includes(race_distance)) {
        race_hours_mode = "always-shown";
        hour_container.classList.remove('hidden');
        race_input_hh_div.classList.add('hidden');
    }

    // 8. Determine minutes mode based on CURRENT race distance
    const single_digit_races = ['400m', '600m', '800m', '1000m', '1200m', '1600m', '1 mi'];

    if (single_digit_races.includes(race_distance)) {
        use_single_minutes_digit = true;
        second_digit_minutes.classList.add('hidden');
        // Dial value already set (either from cookie or defaults)
    } else {
        use_single_minutes_digit = false;
        second_digit_minutes.classList.remove('hidden');
        // Dial values already set (either from cookie or defaults)
    }

    // 9. Set decimal visibility for pace based on CURRENT state
    if (show_pace_output_decimal) {
        pace_00_dial.classList.remove('hidden');
        pace_00_button.classList.remove('is-disabled');
        pace_output_00_button.classList.remove('is-disabled');
    } else {
        pace_00_dial.classList.add('hidden');
        pace_00_button.classList.add('is-disabled');
        pace_output_00_button.classList.add('is-disabled');
        // Don't set decimal to 0 if loading from cookie (already set)
        if (!savedState) {
            d_pace_decimal.textContent = 0;
        }
    }

    // 10. Set decimal visibility for race time based on CURRENT state
    // Also check if we should auto-enable for short races (only when using defaults)
    if (!savedState) {
        const short_races_decimals = ['400m', '600m', '800m', '1000m', '1200m', '1500m', '1600m', '1 mi'];
        const should_show_decimals = show_race_output_decimal || short_races_decimals.includes(race_distance);

        if (should_show_decimals) {
            race_00_dial.classList.remove('hidden');
            race_00_button.classList.remove('is-disabled');
            race_result_00_button.classList.remove('is-disabled');
            show_race_output_decimal = true;
        } else {
            race_00_dial.classList.add('hidden');
            race_00_button.classList.add('is-disabled');
            race_result_00_button.classList.add('is-disabled');
            race_decimal.textContent = 0;
            show_race_output_decimal = false;
        }
    } else {
        // Use saved state
        if (show_race_output_decimal) {
            race_00_dial.classList.remove('hidden');
            race_00_button.classList.remove('is-disabled');
            race_result_00_button.classList.remove('is-disabled');
        } else {
            race_00_dial.classList.add('hidden');
            race_00_button.classList.add('is-disabled');
            race_result_00_button.classList.add('is-disabled');
        }
    }

    // 11. Hide custom input containers by default
    custom_input_divs.forEach(el => el.classList.add('hidden'));
    race_custom_input_container.classList.add('hidden');

    // 12. Within custom containers, show only the selected unit (hide others)
    // Pace custom - show based on custom_pace_mode
    if (custom_pace_mode === "meters") {
        custom_pace_input_row_meters.classList.remove('hidden');
        custom_pace_input_row_yards.classList.add('hidden');
        custom_pace_input_row_km.classList.add('hidden');
        custom_pace_input_row_mi.classList.add('hidden');
        custom_pace_output_row_meters.classList.remove('hidden');
        custom_pace_output_row_yards.classList.add('hidden');
        custom_pace_output_row_km.classList.add('hidden');
        custom_pace_output_row_mi.classList.add('hidden');
    } else if (custom_pace_mode === "yards") {
        custom_pace_input_row_meters.classList.add('hidden');
        custom_pace_input_row_yards.classList.remove('hidden');
        custom_pace_input_row_km.classList.add('hidden');
        custom_pace_input_row_mi.classList.add('hidden');
        custom_pace_output_row_meters.classList.add('hidden');
        custom_pace_output_row_yards.classList.remove('hidden');
        custom_pace_output_row_km.classList.add('hidden');
        custom_pace_output_row_mi.classList.add('hidden');
    } else if (custom_pace_mode === "km") {
        custom_pace_input_row_meters.classList.add('hidden');
        custom_pace_input_row_yards.classList.add('hidden');
        custom_pace_input_row_km.classList.remove('hidden');
        custom_pace_input_row_mi.classList.add('hidden');
        custom_pace_output_row_meters.classList.add('hidden');
        custom_pace_output_row_yards.classList.add('hidden');
        custom_pace_output_row_km.classList.remove('hidden');
        custom_pace_output_row_mi.classList.add('hidden');
    } else if (custom_pace_mode === "mi") {
        custom_pace_input_row_meters.classList.add('hidden');
        custom_pace_input_row_yards.classList.add('hidden');
        custom_pace_input_row_km.classList.add('hidden');
        custom_pace_input_row_mi.classList.remove('hidden');
        custom_pace_output_row_meters.classList.add('hidden');
        custom_pace_output_row_yards.classList.add('hidden');
        custom_pace_output_row_km.classList.add('hidden');
        custom_pace_output_row_mi.classList.remove('hidden');
    }

    // Race custom - show based on custom_race_distance_units
    if (custom_race_distance_units === "meters") {
        custom_race_input_meters.classList.remove('hidden');
        custom_race_input_km.classList.add('hidden');
        custom_race_input_mi.classList.add('hidden');
    } else if (custom_race_distance_units === "km") {
        custom_race_input_meters.classList.add('hidden');
        custom_race_input_km.classList.remove('hidden');
        custom_race_input_mi.classList.add('hidden');
    } else if (custom_race_distance_units === "mi") {
        custom_race_input_meters.classList.add('hidden');
        custom_race_input_km.classList.add('hidden');
        custom_race_input_mi.classList.remove('hidden');
    }

    // 11b. Show custom containers if custom modes are active
    if (pace_mode === "custom") {
        custom_input_divs.forEach(el => el.classList.remove('hidden'));
        pace_input_label.textContent = "";
        pace_output_label.textContent = "";
    }

    if (race_distance === "Custom") {
        race_custom_input_container.classList.remove('hidden');
    }

    // 13. Show all races (no category filter)
    race_distance_buttons.forEach(btn => {
        btn.classList.remove('hidden');
    });

    // 14. Set UI text labels based on CURRENT state
    pace_input_label.textContent = pace_mode;
    pace_output_label.textContent = pace_mode;
    race_text.textContent = race_distance;

    // 14b. If custom race, update the race text to show actual distance (e.g., "322 meters")
    if (race_distance === "Custom") {
        updateCustomRaceDistance(); // This sets race_text.textContent to proper format
    }

    // 15. Initialize banner visibility (uses separate cookie)
    initializeBanner();

    // 16. Calculate and display initial result
    console.log('Calling updateResult() to calculate initial output...');
    updateResult();

    console.log('===== Calculator Initialized =====');
}

// ============================================================================
// BANNER MANAGEMENT (Separate Cookie)
// ============================================================================

/**
 * Saves banner closed state to its own cookie (separate from calculator state)
 * Expires in 30 days
 */
function saveBannerState(isClosed) {
    try {
        const expires = new Date();
        expires.setDate(expires.getDate() + 30); // 30 days from now
        document.cookie = `racePaceBanner=${isClosed}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
        console.log('Banner state saved:', isClosed);
    } catch (e) {
        console.warn('Failed to save banner state:', e);
    }
}

/**
 * Loads banner closed state from cookie
 * Returns true if banner was closed, false otherwise
 */
function loadBannerState() {
    const cookies = document.cookie.split(';');
    for (let cookie of cookies) {
        const [name, value] = cookie.trim().split('=');
        if (name === 'racePaceBanner') {
            return value === 'true';
        }
    }
    return false; // Default to showing banner
}

/**
 * Initializes the banner based on its own saved state
 */
function initializeBanner() {
    const banner = document.querySelector('.mee-banner');
    const closeButton = document.getElementById('mee-banner-close');

    if (!banner || !closeButton) {
        console.warn('Banner elements not found');
        return;
    }

    // Check if user has previously closed the banner
    const bannerClosed = loadBannerState();

    if (bannerClosed) {
        banner.classList.add('hidden');
    } else {
        banner.classList.remove('hidden');
    }

    // Handle close button click
    closeButton.addEventListener('click', function() {
        banner.classList.add('hidden');
        saveBannerState(true);
    });
}

// ============================================================================
// RESET BUTTON
// ============================================================================

const reset_button = document.querySelector('.reset-box button');

reset_button.addEventListener('click', () => {
    console.log('Reset button clicked - restoring defaults');

    // Clear cookie
    clearStateCookie();

    // Reload page to reinitialize with defaults
    location.reload();
});

// ============================================================================
// INITIALIZE ON PAGE LOAD
// ============================================================================

// Initialize calculator on page load
initializeCalculator();