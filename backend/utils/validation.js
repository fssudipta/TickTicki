// Validation utilities for Bangladesh-specific formats

/**
 * Validates Bangladesh phone numbers
 * Supports formats:
 * - 01XXXXXXXXX (11 digits starting with 01)
 * - +8801XXXXXXXXX (international format)
 * - 8801XXXXXXXXX (without +)
 * 
 * @param {string} phoneNumber - The phone number to validate
 * @returns {object} - { isValid: boolean, message: string, formatted: string }
 */
export const validateBangladeshPhoneNumber = (phoneNumber) => {
    if (!phoneNumber) {
        return {
            isValid: false,
            message: 'Phone number is required',
            formatted: ''
        };
    }

    // Remove all non-digit characters except +
    let cleaned = phoneNumber.replace(/[^\d+]/g, '');
    
    // Handle international format
    if (cleaned.startsWith('+880')) {
        cleaned = cleaned.substring(4); // Remove +880
    } else if (cleaned.startsWith('880')) {
        cleaned = cleaned.substring(3); // Remove 880
    }
    
    // Remove leading 0 if present
    if (cleaned.startsWith('0')) {
        cleaned = cleaned.substring(1);
    }
    
    // Validate length and format
    if (cleaned.length !== 10) {
        return {
            isValid: false,
            message: 'Phone number must be 11 digits (including leading 0)',
            formatted: ''
        };
    }
    
    // Check if it starts with valid Bangladesh mobile prefixes
    const validPrefixes = [
        '11', '13', '14', '15', '16', '17', '18', '19', // Mobile operators
        '21', '22', '23', '24', '25', '26', '27', '28', '29', // Dhaka
        '31', '32', '33', '34', '35', '36', '37', '38', '39', // Chittagong
        '41', '42', '43', '44', '45', '46', '47', '48', '49', // Sylhet
        '51', '52', '53', '54', '55', '56', '57', '58', '59', // Khulna
        '61', '62', '63', '64', '65', '66', '67', '68', '69', // Barisal
        '71', '72', '73', '74', '75', '76', '77', '78', '79', // Rajshahi
        '81', '82', '83', '84', '85', '86', '87', '88', '89'  // Rangpur
    ];
    
    const prefix = cleaned.substring(0, 2);
    if (!validPrefixes.includes(prefix)) {
        return {
            isValid: false,
            message: 'Invalid phone number prefix for Bangladesh',
            formatted: ''
        };
    }
    
    // Format as 01XXXXXXXXX
    const formatted = `0${cleaned}`;
    
    return {
        isValid: true,
        message: 'Valid Bangladesh phone number',
        formatted: formatted
    };
};

/**
 * Validates Bangladesh NID (National ID) numbers
 * Supports formats:
 * - 10 digits (old format)
 * - 17 digits (new smart NID format)
 * 
 * @param {string} nid - The NID number to validate
 * @returns {object} - { isValid: boolean, message: string, formatted: string }
 */
export const validateBangladeshNID = (nid) => {
    if (!nid) {
        return {
            isValid: false,
            message: 'NID number is required',
            formatted: ''
        };
    }
    
    // Remove all non-digit characters
    const cleaned = nid.replace(/\D/g, '');
    
    // Check length
    if (cleaned.length === 10) {
        // Old format NID (10 digits)
        // Validate using Luhn algorithm for checksum
        if (isValidLuhn(cleaned)) {
            return {
                isValid: true,
                message: 'Valid 10-digit NID number',
                formatted: cleaned
            };
        } else {
            return {
                isValid: false,
                message: 'Invalid 10-digit NID number (checksum failed)',
                formatted: ''
            };
        }
    } else if (cleaned.length === 17) {
        // New smart NID format (17 digits)
        // Format: YYYYMMDD000000000 (YYYY=year, MM=month, DD=day, followed by 9 zeros)
        const year = parseInt(cleaned.substring(0, 4));
        const month = parseInt(cleaned.substring(4, 6));
        const day = parseInt(cleaned.substring(6, 8));
        
        // Basic date validation
        if (year < 1900 || year > new Date().getFullYear()) {
            return {
                isValid: false,
                message: 'Invalid year in NID number',
                formatted: ''
            };
        }
        
        if (month < 1 || month > 12) {
            return {
                isValid: false,
                message: 'Invalid month in NID number',
                formatted: ''
            };
        }
        
        if (day < 1 || day > 31) {
            return {
                isValid: false,
                message: 'Invalid day in NID number',
                formatted: ''
            };
        }
        
        // Check if the last 9 digits are zeros (placeholder)
        const lastNineDigits = cleaned.substring(8);
        if (lastNineDigits === '000000000') {
            return {
                isValid: true,
                message: 'Valid 17-digit smart NID number (placeholder format)',
                formatted: cleaned
            };
        }
        
        return {
            isValid: true,
            message: 'Valid 17-digit smart NID number',
            formatted: cleaned
        };
    } else {
        return {
            isValid: false,
            message: 'NID number must be either 10 digits (old format) or 17 digits (smart NID)',
            formatted: ''
        };
    }
};

/**
 * Luhn algorithm implementation for NID checksum validation
 * @param {string} number - The number to validate
 * @returns {boolean} - True if valid checksum
 */
const isValidLuhn = (number) => {
    let sum = 0;
    let isEven = false;
    
    // Loop through values starting from the rightmost side
    for (let i = number.length - 1; i >= 0; i--) {
        let digit = parseInt(number.charAt(i));
        
        if (isEven) {
            digit *= 2;
            if (digit > 9) {
                digit -= 9;
            }
        }
        
        sum += digit;
        isEven = !isEven;
    }
    
    return (sum % 10) === 0;
};

/**
 * Formats phone number for display
 * @param {string} phoneNumber - The phone number to format
 * @returns {string} - Formatted phone number
 */
export const formatPhoneNumber = (phoneNumber) => {
    if (!phoneNumber) return '';
    
    const validation = validateBangladeshPhoneNumber(phoneNumber);
    if (!validation.isValid) return phoneNumber;
    
    const formatted = validation.formatted;
    // Format as 01X XXX XXX XXX
    return `${formatted.substring(0, 3)} ${formatted.substring(3, 6)} ${formatted.substring(6, 9)} ${formatted.substring(9)}`;
};

/**
 * Formats NID number for display
 * @param {string} nid - The NID number to format
 * @returns {string} - Formatted NID number
 */
export const formatNIDNumber = (nid) => {
    if (!nid) return '';
    
    const validation = validateBangladeshNID(nid);
    if (!validation.isValid) return nid;
    
    const formatted = validation.formatted;
    
    if (formatted.length === 10) {
        // Format as XXX XXX XXX X
        return `${formatted.substring(0, 3)} ${formatted.substring(3, 6)} ${formatted.substring(6, 9)} ${formatted.substring(9)}`;
    } else if (formatted.length === 17) {
        // Format as YYYY MM DD 000 000 000
        return `${formatted.substring(0, 4)} ${formatted.substring(4, 6)} ${formatted.substring(6, 8)} ${formatted.substring(8, 11)} ${formatted.substring(11, 14)} ${formatted.substring(14)}`;
    }
    
    return formatted;
};