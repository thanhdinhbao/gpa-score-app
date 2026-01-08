import React, { useState } from 'react';
import { Target, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';
import { requiredNextTermGPA, estimateMinHighGrades, GRADE_ORDER } from '../utils/gpaLogic';
import clsx from 'clsx';

export default function TargetGPA() {
    const [currentGPA, setCurrentGPA] = useState('');
    const [currentCredits, setCurrentCredits] = useState('');
    const [targetGPA, setTargetGPA] = useState('');
    const [nextCredits, setNextCredits] = useState('');

    // Estimation Inputs
    const [numCourses, setNumCourses] = useState('5');
    const [baselineGrade, setBaselineGrade] = useState('C'); // A reasonable baseline
    const [estimationMode, setEstimationMode] = useState('uniform'); // 'uniform' or 'custom'
    const [customCreditsInput, setCustomCreditsInput] = useState('');

    // Process custom credits
    let creditsForEst = parseFloat(nextCredits);
    let numCoursesForEst = parseFloat(numCourses);

    if (estimationMode === 'custom') {
        const list = customCreditsInput.split(',')
            .map(s => parseFloat(s.trim()))
            .filter(n => !isNaN(n) && n > 0);
        if (list.length > 0) {
            creditsForEst = list; // Pass array
            numCoursesForEst = list.length;
        }
    }

    const required = requiredNextTermGPA(currentGPA, currentCredits, targetGPA, nextCredits);
    const isFeasible = required > 0 && required <= 4.0;
    const isImpossible = required > 4.0;

    // Estimate logic
    const estimation = estimateMinHighGrades(required, creditsForEst, numCoursesForEst, baselineGrade);

    return (
        <div className="space-y-6">

            {/* Input Section */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Target className="text-emerald-500" size={20} />
                    Nhập thông tin hiện tại & Mục tiêu
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">GPA hiện tại</label>
                            <input
                                type="number"
                                value={currentGPA} onChange={e => setCurrentGPA(e.target.value)}
                                placeholder="VD: 3.2"
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-lg font-semibold"
                                step="0.01" max="4.0"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Tổng số tín chỉ đã tích lũy</label>
                            <input
                                type="number"
                                value={currentCredits} onChange={e => setCurrentCredits(e.target.value)}
                                placeholder="VD: 60"
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                        </div>
                    </div>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">GPA Mục tiêu sau kỳ tới</label>
                            <input
                                type="number"
                                value={targetGPA} onChange={e => setTargetGPA(e.target.value)}
                                placeholder="VD: 3.5"
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-emerald-200 dark:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-lg font-bold text-emerald-600 dark:text-emerald-400"
                                step="0.01" max="4.0"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-500 mb-1">Số tín chỉ dự kiến kỳ tới</label>
                            <input
                                type="number"
                                value={nextCredits} onChange={e => setNextCredits(e.target.value)}
                                placeholder="VD: 15"
                                className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Result Card */}
            {(required > 0 || isImpossible) && (
                <div className={clsx(
                    "p-6 rounded-2xl shadow-lg border transition-all animate-in fade-in zoom-in-95 duration-300",
                    isImpossible
                        ? "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
                        : "bg-emerald-600 border-emerald-500 text-white"
                )}>
                    <div className="flex items-start md:items-center justify-between flex-col md:flex-row gap-4">
                        <div>
                            <h4 className={clsx("text-sm font-medium uppercase tracking-wider mb-1", isImpossible ? "text-red-600 dark:text-red-400" : "text-emerald-100")}>
                                {isImpossible ? "Cảnh báo" : "Kết quả"}
                            </h4>
                            <p className={clsx("text-lg", isImpossible ? "text-gray-800 dark:text-gray-200" : "")}>
                                Để đạt mục tiêu <span className="font-bold">{targetGPA}</span>, GPA kỳ tới cần đạt:
                            </p>
                        </div>
                        <div className="text-right">
                            <span className={clsx("text-5xl font-extrabold tracking-tighter", isImpossible ? "text-red-500" : "")}>
                                {required.toFixed(2)}
                            </span>
                        </div>
                    </div>
                    {isImpossible && (
                        <div className="mt-4 flex items-center gap-2 text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/40 p-3 rounded-lg">
                            <AlertTriangle size={20} />
                            <span className="font-medium">Mục tiêu không khả thi (GPA &gt; 4.0). Hãy giảm mục tiêu hoặc tăng số tín chỉ.</span>
                        </div>
                    )}
                </div>
            )}

            {/* Estimation Section - Only show if feasible */}
            {isFeasible && (
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold flex items-center gap-2">
                            <TrendingUp className="text-blue-500" size={20} />
                            Chiến thuật (Ước lượng)
                        </h3>
                    </div>

                    {/* Uniform vs Custom Toggle */}
                    <div className="mb-4 flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="radio"
                                name="estMode"
                                checked={estimationMode === 'uniform'}
                                onChange={() => setEstimationMode('uniform')}
                                className="accent-blue-600 w-4 h-4"
                            />
                            <span className="text-gray-700 dark:text-gray-300">Giả định đều</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="radio"
                                name="estMode"
                                checked={estimationMode === 'custom'}
                                onChange={() => setEstimationMode('custom')}
                                className="accent-blue-600 w-4 h-4"
                            />
                            <span className="text-gray-700 dark:text-gray-300">Tín chỉ cụ thể</span>
                        </label>
                    </div>

                    <div className="flex flex-col md:flex-row gap-6 mb-6">
                        <div className="flex-1">
                            {estimationMode === 'uniform' ? (
                                <>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Số môn dự kiến</label>
                                    <input
                                        type="number"
                                        value={numCourses}
                                        onChange={e => setNumCourses(e.target.value)}
                                        className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                    <p className="text-xs text-gray-400 mt-1">Giả định các môn có số tín chỉ bằng nhau</p>
                                </>
                            ) : (
                                <>
                                    <label className="block text-sm font-medium text-gray-500 mb-1">Nhập danh sách tín chỉ</label>
                                    <input
                                        type="text"
                                        value={customCreditsInput}
                                        onChange={e => setCustomCreditsInput(e.target.value)}
                                        placeholder="Ví dụ: 3, 3, 4, 2"
                                        className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                    <p className="text-xs text-gray-400 mt-1">Phân cách bằng dấu phẩy</p>
                                </>
                            )}
                        </div>
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-gray-500 mb-1">Điểm nền tối thiểu (Baseline)</label>
                            <select
                                value={baselineGrade}
                                onChange={e => setBaselineGrade(e.target.value)}
                                className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                {GRADE_ORDER.filter(g => g !== 'F').map(g => (
                                    <option key={g} value={g}>{g} ({gradeToVal(g)})</option>
                                ))}
                            </select>
                            <p className="text-xs text-gray-400 mt-1">Mức điểm thấp nhất bạn chấp nhận cho các môn</p>
                        </div>
                    </div>

                    <div className="bg-blue-50 dark:bg-blue-900/20 p-5 rounded-xl border border-blue-100 dark:border-blue-900/50">
                        {estimation ? (
                            estimation.impossible ? (
                                <div className="flex items-center gap-3 text-red-600 dark:text-red-400">
                                    <AlertTriangle />
                                    <span>{estimation.message}</span>
                                </div>
                            ) : (
                                <div className="flex items-start gap-4">
                                    <div className="mt-1 bg-blue-100 dark:bg-blue-800 p-2 rounded-full text-blue-600 dark:text-blue-300">
                                        <CheckCircle size={24} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-lg text-blue-900 dark:text-blue-100">Gợi ý tối thiểu</h4>
                                        <p className="text-blue-800 dark:text-blue-200 mt-1">
                                            {estimation.message}
                                        </p>
                                        {/* Simplified visualizer for uniform mode, text for custom */}
                                        {estimationMode === 'uniform' && estimation.countA > 0 && (
                                            <div className="mt-3 flex gap-2 flex-wrap">
                                                {[...Array(estimation.countA)].map((_, i) => (
                                                    <span key={i} className="inline-block px-3 py-1 bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300 rounded-md font-bold text-sm border border-green-200 dark:border-green-800">
                                                        Môn A
                                                    </span>
                                                ))}
                                                {[...Array(Math.max(0, parseInt(numCourses) - estimation.countA))].map((_, i) => (
                                                    <span key={i} className="inline-block px-3 py-1 bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300 rounded-md font-medium text-sm border border-gray-300 dark:border-gray-600">
                                                        {baselineGrade}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )
                        ) : (
                            <div className="text-gray-500 italic">Nhập đủ thông tin để xem gợi ý...</div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

function gradeToVal(g) {
    const map = { 'A': 4.0, 'B+': 3.5, 'B': 3.0, 'C+': 2.5, 'C': 2.0, 'D+': 1.5, 'D': 1.0 };
    return map[g] || 0;
}
