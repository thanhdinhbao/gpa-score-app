import React, { useState, useEffect } from 'react';
import { Plus, Trash2, RotateCcw, BookOpen, GraduationCap } from 'lucide-react';
import { GRADE_SCALE, GRADE_ORDER, calcGPA, letterToPoint } from '../utils/gpaLogic';
import clsx from 'clsx';

export default function SemesterGPA() {
    const [courses, setCourses] = useState(() => {
        const saved = localStorage.getItem('semesterCourses');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                return [];
            }
        }
        // Default sample data
        return [
            { id: 1, name: 'Toán cao cấp', credits: 3, grade: 'A' },
            { id: 2, name: 'Lập trình Web', credits: 4, grade: 'B+' }
        ];
    });

    const [newName, setNewName] = useState('');
    const [newCredits, setNewCredits] = useState('');
    const [newGrade, setNewGrade] = useState('A');

    // Edit State
    const [editId, setEditId] = useState(null);

    useEffect(() => {
        localStorage.setItem('semesterCourses', JSON.stringify(courses));
    }, [courses]);

    const addOrUpdateCourse = (e) => {
        e.preventDefault();
        if (!newName.trim() || !newCredits || parseFloat(newCredits) <= 0) return;

        if (editId) {
            setCourses(courses.map(c =>
                c.id === editId
                    ? { ...c, name: newName, credits: parseFloat(newCredits), grade: newGrade }
                    : c
            ));
            cancelEdit();
        } else {
            const course = {
                id: Date.now(),
                name: newName,
                credits: parseFloat(newCredits),
                grade: newGrade
            };
            setCourses([...courses, course]);
            setNewName('');
            setNewCredits('');
        }
    };

    const startEdit = (course) => {
        setEditId(course.id);
        setNewName(course.name);
        setNewCredits(course.credits);
        setNewGrade(course.grade);
    };

    const cancelEdit = () => {
        setEditId(null);
        setNewName('');
        setNewCredits('');
        setNewGrade('A');
    };

    const removeCourse = (id) => {
        if (window.confirm('Bạn có chắc muốn xóa môn này?')) {
            setCourses(courses.filter(c => c.id !== id));
            if (editId === id) cancelEdit();
        }
    };

    const resetData = () => {
        if (window.confirm('Bạn có chắc muốn xóa hết dữ liệu?')) {
            setCourses([]);
            cancelEdit();
        }
    };

    const gpa = calcGPA(courses);
    const totalCredits = courses.reduce((acc, c) => acc + (parseFloat(c.credits) || 0), 0);
    const totalPoints = courses.reduce((acc, c) => acc + (letterToPoint(c.grade) * parseFloat(c.credits)), 0);

    return (
        <div className="space-y-6">
            {/* Summary Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center">
                    <span className="text-sm text-gray-500 dark:text-gray-400 mb-1">Môn học</span>
                    <span className="text-3xl font-bold">{courses.length}</span>
                </div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center">
                    <span className="text-sm text-gray-500 dark:text-gray-400 mb-1">Tổng tín chỉ</span>
                    <span className="text-3xl font-bold">{totalCredits}</span>
                </div>
                <div className="bg-indigo-600 p-6 rounded-2xl shadow-lg border border-indigo-500 flex flex-col items-center justify-center text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-10">
                        <GraduationCap size={64} />
                    </div>
                    <span className="text-indigo-100 text-sm mb-1 font-medium">GPA Kỳ Này</span>
                    <span className="text-4xl font-extrabold tracking-tight">{gpa.toFixed(2)}</span>
                    <span className="text-xs text-indigo-200 mt-1">Điểm: {totalPoints.toFixed(1)}</span>
                </div>
            </div>

            {/* Add/Edit Form */}
            <div className={clsx("bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border transition-colors", editId ? "border-indigo-500 ring-1 ring-indigo-500" : "border-gray-100 dark:border-gray-700")}>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <BookOpen className={editId ? "text-indigo-600" : "text-indigo-500"} size={20} />
                    {editId ? "Sửa Môn Học" : "Thêm Môn Học"}
                </h3>
                <form onSubmit={addOrUpdateCourse} className="flex flex-col md:flex-row gap-4">
                    <input
                        type="text"
                        placeholder="Tên môn (VD: Giải tích)"
                        value={newName}
                        onChange={e => setNewName(e.target.value)}
                        className="flex-1 px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <div className="flex gap-4">
                        <input
                            type="number"
                            placeholder="Số TC"
                            value={newCredits}
                            onChange={e => setNewCredits(e.target.value)}
                            className="w-24 px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            min="0.5"
                            step="0.5"
                        />
                        <select
                            value={newGrade}
                            onChange={e => setNewGrade(e.target.value)}
                            className="w-24 px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        >
                            {GRADE_ORDER.filter(g => g !== 'F').map(g => (
                                <option key={g} value={g}>{g}</option>
                            ))}
                        </select>
                    </div>
                    <button
                        type="submit"
                        className={clsx(
                            "text-white px-6 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2",
                            editId ? "bg-emerald-600 hover:bg-emerald-700" : "bg-indigo-600 hover:bg-indigo-700"
                        )}
                    >
                        {editId ? "Lưu" : <><Plus size={18} /> Thêm</>}
                    </button>
                    {editId && (
                        <button
                            type="button"
                            onClick={cancelEdit}
                            className="bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg font-medium transition-colors"
                        >
                            Hủy
                        </button>
                    )}
                </form>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 text-sm">
                                <th className="px-6 py-4 font-medium">Tên môn</th>
                                <th className="px-6 py-4 font-medium w-32">Số TC</th>
                                <th className="px-6 py-4 font-medium w-32">Điểm chữ</th>
                                <th className="px-6 py-4 font-medium w-32">Quy đổi</th>
                                <th className="px-6 py-4 font-medium w-20 text-center">Hành động</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {courses.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-gray-400">
                                        Chưa có môn học nào
                                    </td>
                                </tr>
                            ) : (
                                courses.map(course => (
                                    <tr
                                        key={course.id}
                                        className={clsx(
                                            "transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/30",
                                            editId === course.id ? "bg-indigo-50 dark:bg-indigo-900/10" : ""
                                        )}
                                        onClick={() => !editId && startEdit(course)}
                                        style={{ cursor: editId ? 'default' : 'pointer' }}
                                    >
                                        <td className="px-6 py-4 font-medium">{course.name}</td>
                                        <td className="px-6 py-4">{course.credits}</td>
                                        <td className="px-6 py-4">
                                            <span className={clsx(
                                                "px-2 py-1 rounded text-xs font-bold",
                                                course.grade === 'A' ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" :
                                                    course.grade.startsWith('B') ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" :
                                                        "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                                            )}>
                                                {course.grade}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-500">{letterToPoint(course.grade)}</td>
                                        <td className="px-6 py-4 text-center" onClick={e => e.stopPropagation()}>
                                            <div className="flex justify-center gap-2">
                                                <button
                                                    onClick={() => startEdit(course)}
                                                    className="p-2 text-gray-400 hover:text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                                                    title="Sửa"
                                                >
                                                    <BookOpen size={16} />
                                                </button>
                                                <button
                                                    onClick={() => removeCourse(course.id)}
                                                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                                    title="Xóa"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {courses.length > 0 && (
                <div className="flex justify-end">
                    <button
                        onClick={resetData}
                        className="text-red-500 text-sm hover:underline flex items-center gap-1"
                    >
                        <RotateCcw size={14} /> Reset all data
                    </button>
                </div>
            )}
        </div>
    );
}
