
export const GRADE_SCALE = {
    'A': 4.0,
    'B+': 3.5,
    'B': 3.0,
    'C+': 2.5,
    'C': 2.0,
    'D+': 1.5,
    'D': 1.0,
    'F': 0.0,
};

export const GRADE_ORDER = ['A', 'B+', 'B', 'C+', 'C', 'D+', 'D', 'F'];

export function letterToPoint(letter) {
    return GRADE_SCALE[letter] ?? 0;
}

export function calcGPA(courses) {
    if (!courses || courses.length === 0) return 0;

    let totalPoints = 0;
    let totalCredits = 0;

    courses.forEach(c => {
        const cred = parseFloat(c.credits);
        if (!isNaN(cred) && cred > 0) {
            totalPoints += letterToPoint(c.grade) * cred;
            totalCredits += cred;
        }
    });

    if (totalCredits === 0) return 0;
    return (totalPoints / totalCredits); // We return raw value, UI handles rounding
}

export function requiredNextTermGPA(currentGPA, currentCredits, targetGPA, nextCredits) {
    const curG = parseFloat(currentGPA) || 0;
    const curC = parseFloat(currentCredits) || 0;
    const tarG = parseFloat(targetGPA) || 0;
    const nxtC = parseFloat(nextCredits) || 0;

    if (nxtC <= 0) return 0;

    // Target = (CurG*CurC + NextG*NextC) / (CurC + NextC)
    // NextG * NextC = Target*(CurC + NextC) - CurG*CurC
    const totalRequiredPoints = tarG * (curC + nxtC);
    const currentPoints = curG * curC;
    const neededPoints = totalRequiredPoints - currentPoints;

    const required = neededPoints / nxtC;
    return required;
}

/**
 * Estimates minimum high grades to reach target.
 * 
 * @param {number} requiredGPA - The GPA needed for the next term 
 * @param {number|number[]} totalCreditsOrList - Total credits OR array of credits per course
 * @param {number} numCourses - Number of courses (ignored if list provided)
 * @param {string} baselineGrade - The grade assumed for non-upgraded courses (default 'C')
 */
export function estimateMinHighGrades(requiredGPA, totalCreditsOrList, numCourses, baselineGrade = 'C') {
    let creditsList = [];
    let totalCredits = 0;

    // Determine input mode
    if (Array.isArray(totalCreditsOrList)) {
        creditsList = totalCreditsOrList.sort((a, b) => b - a); // Sort desc to prioritize upgrading high-credit courses
        totalCredits = creditsList.reduce((a, b) => a + b, 0);
        numCourses = creditsList.length;
    } else {
        totalCredits = parseFloat(totalCreditsOrList);
        if (numCourses <= 0 || totalCredits <= 0) return null;
        // Equal distribution assumption
        const avg = totalCredits / numCourses;
        creditsList = Array(numCourses).fill(avg);
    }

    if (totalCredits <= 0) return null;

    // If required > 4.0, impossible
    if (requiredGPA > 4.0001) {
        return { impossible: true, message: "Mục tiêu không khả thi (> 4.0)" };
    }

    if (requiredGPA <= letterToPoint(baselineGrade)) {
        return { impossible: false, countA: 0, message: `Bạn chỉ cần trung bình trên ${baselineGrade}` };
    }

    const requiredPoints = requiredGPA * totalCredits;
    const baselinePoint = letterToPoint(baselineGrade);

    // Initial points with all baseline
    let currentPoints = baselinePoint * totalCredits;
    let upgradedCount = 0;
    let upgradedIndices = [];

    // Greedy approach: Upgrade largest credit courses first to A
    for (let i = 0; i < creditsList.length; i++) {
        if (currentPoints >= requiredPoints - 0.0001) break;

        const credit = creditsList[i];
        const gain = (4.0 - baselinePoint) * credit;
        currentPoints += gain;
        upgradedCount++;
        upgradedIndices.push(i);
    }

    if (currentPoints < requiredPoints - 0.0001) {
        return { impossible: true, message: "Cần nhiều hơn số môn dự kiến để đạt A" }; // Should rarely happen if < 4.0
    }

    // Build message
    if (Array.isArray(totalCreditsOrList)) {
        // Count specific credit types
        const upgradedCredits = upgradedIndices.map(i => creditsList[i]);
        // Group by credit value: "2 môn 3TC, 1 môn 4TC"
        const counts = {};
        upgradedCredits.forEach(c => counts[c] = (counts[c] || 0) + 1);

        const details = Object.entries(counts)
            .sort((a, b) => b[0] - a[0])
            .map(([cr, count]) => `${count} môn ${cr}TC`)
            .join(', ');

        return {
            impossible: false,
            countA: upgradedCount,
            baseline: baselineGrade,
            message: `Cần ít nhất ${upgradedCount} môn A (${details}), các môn còn lại tối thiểu ${baselineGrade}.`
        };
    } else {
        return {
            impossible: false,
            countA: upgradedCount,
            baseline: baselineGrade,
            message: `Cần ít nhất ${upgradedCount} môn A, các môn còn lại có thể là ${baselineGrade} (hoặc tương đương).`
        };
    }
}
