import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Layers, BookOpen, RotateCcw } from 'lucide-react';
import clsx from 'clsx';

export default function CumulativeGPA() {
    const [semesters, setSemesters] = useState(() => {
        const saved = localStorage.getItem('cumulativeSemesters');
        return saved ? JSON.parse(saved) : [
            { id: 1, name: 'Năm 1 - Kỳ 1', gpa: 3.2, credits: 15 },
            { id: 2, name: 'Năm 1 - Kỳ 2', gpa: 3.6, credits: 18 }
        ];
    });

    const [name, setName] = useState('');
    const [gpa, setGpa] = useState('');
    const [credits, setCredits] = useState('');
    const [editId, setEditId] = useState(null);

    useEffect(() => {
        localStorage.setItem('cumulativeSemesters', JSON.stringify(semesters));
    }, [semesters]);

    const addOrUpdateSemester = (e) => {
        e.preventDefault();
        if (!name.trim() || !gpa || !credits) return;

        if (editId) {
            setSemesters(semesters.map(s => s.id === editId ? {
                ...s, name, gpa: parseFloat(gpa), credits: parseFloat(credits)
            } : s));
            cancelEdit();
        } else {
            const newSem = {
                id: Date.now(),
                name,
                gpa: parseFloat(gpa),
                credits: parseFloat(credits)
            };
            setSemesters([...semesters, newSem]);
            clearForm();
        }
    };

    const clearForm = () => {
        setName('');
        setGpa('');
        setCredits('');
    };

    const cancelEdit = () => {
        setEditId(null);
        clearForm();
    };

    const startEdit = (s) => {
        setEditId(s.id);
        setName(s.name);
        setGpa(s.gpa);
        setCredits(s.credits);
    };

    const removeSemester = (id) => {
        if (window.confirm("Xóa kỳ học này?")) {
            setSemesters(semesters.filter(s => s.id !== id));
            if (editId === id) cancelEdit();
        }
    };

    const resetAll = () => {
        if (window.confirm("Xóa toàn bộ dữ liệu kỳ học?")) {
            setSemesters([]);
            cancelEdit();
        }
    };

    const totalCredits = semesters.reduce((acc, s) => acc + (s.credits || 0), 0);
    const weightedSum = semesters.reduce((acc, s) => acc + (s.gpa * s.credits), 0);
    const cumulativeGPA = totalCredits > 0 ? (weightedSum / totalCredits) : 0;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4">
                {/* Stats */}
                <div className="flex-1 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
                    <div className="absolute -right-6 -top-6 text-white opacity-10">
                        <Layers size={120} />
                    </div>
                    <p className="text-indigo-100 font-medium mb-1">Cumulative GPA</p>
                    <h2 className="text-5xl font-extrabold tracking-tight">{cumulativeGPA.toFixed(2)}</h2>
                    <div className="mt-4 flex gap-6 text-indigo-200 text-sm">
                        <div>
                            <span className="block font-bold text-white text-lg">{totalCredits}</span>
                            <span>TC Tích lũy</span>
                        </div>
                        <div>
                            <span className="block font-bold text-white text-lg">{semesters.length}</span>
                            <span>Kỳ học</span>
                        </div>
                    </div>
                </div>

                {/* Form */}
                <div className="flex-1 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                        {editId ? "Sửa Kỳ Học" : "Thêm Kỳ Học"}
                    </h3>
                    <form onSubmit={addOrUpdateSemester} className="space-y-4">
                        <div>
                            <input
                                type="text" placeholder="Tên kỳ (VD: 2023.1)"
                                className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                value={name} onChange={e => setName(e.target.value)}
                            />
                        </div>
                        <div className="flex gap-4">
                            <div className="flex-1">
                                <input
                                    type="number" placeholder="GPA (VD: 3.5)" step="0.01" max="4.0"
                                    className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    value={gpa} onChange={e => setGpa(e.target.value)}
                                />
                            </div>
                            <div className="flex-1">
                                <input
                                    type="number" placeholder="Số TC (VD: 18)"
                                    className="w-full px-4 py-2 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    value={credits} onChange={e => setCredits(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <button type="submit" className={clsx("flex-1 py-2 rounded-lg font-medium text-white transition-colors", editId ? "bg-purple-600 hover:bg-purple-700" : "bg-indigo-600 hover:bg-indigo-700")}>
                                {editId ? "Cập nhật" : "Thêm"}
                            </button>
                            {editId && (
                                <button type="button" onClick={cancelEdit} className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg text-gray-700 dark:text-gray-300">
                                    Hủy
                                </button>
                            )}
                        </div>
                    </form>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 text-sm">
                        <tr>
                            <th className="px-6 py-4">Kỳ học</th>
                            <th className="px-6 py-4">Số TC</th>
                            <th className="px-6 py-4">GPA</th>
                            <th className="px-6 py-4 text-center">Hành động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {semesters.length === 0 ? (
                            <tr><td colSpan="4" className="text-center py-6 text-gray-400">Chưa có dữ liệu</td></tr>
                        ) : (
                            semesters.map(s => (
                                <tr key={s.id} className={clsx("hover:bg-gray-50 dark:hover:bg-gray-700/30", editId === s.id && "bg-purple-50 dark:bg-purple-900/10")}>
                                    <td className="px-6 py-4 font-medium">{s.name}</td>
                                    <td className="px-6 py-4">{s.credits}</td>
                                    <td className="px-6 py-4 font-bold text-gray-700 dark:text-gray-300">{s.gpa.toFixed(2)}</td>
                                    <td className="px-6 py-4 text-center">
                                        <div className="flex justify-center gap-2">
                                            <button onClick={() => startEdit(s)} className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg">
                                                <BookOpen size={16} />
                                            </button>
                                            <button onClick={() => removeSemester(s.id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg">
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

            {semesters.length > 0 && (
                <div className="flex justify-end">
                    <button onClick={resetAll} className="text-red-500 text-sm hover:underline flex items-center gap-1">
                        <RotateCcw size={14} /> Xóa tất cả
                    </button>
                </div>
            )}
        </div>
    );
}
