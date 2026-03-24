import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import * as userService from '../services/userService';
import Navbar from '../components/layout/Navbar';
import { citiesByCountry } from '../data/citiesData';

export default function ProfilePage() {
    const navigate = useNavigate();
    const user = useAuthStore((state) => state.user);
    const updateUser = useAuthStore((state) => state.updateUser);
    const logout = useAuthStore((state) => state.logout);

    const avatarInputRef = useRef(null);
    const coverInputRef = useRef(null);

    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('profile');
    const [saveSuccess, setSaveSuccess] = useState(false);

    // countries from API only
    const [countries, setCountries] = useState([]);
    const [cities, setCities] = useState([]);
    const [loadingCountries, setLoadingCountries] = useState(true);

    // profile form
    const [profileForm, setProfileForm] = useState({
        name: '',
        bio: '',
        selectedCountry: null,
        selectedCity: '',
        website: '',
        phone: '',
        phoneCode: '',
        showPhone: true,
        jobTitle: '',
        department: ''
    });

    // email form
    const [emailForm, setEmailForm] = useState({ newEmail: '', password: '' });

    // password form
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    // delete account
    const [deletePassword, setDeletePassword] = useState('');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    // errors
    const [profileError, setProfileError] = useState(null);
    const [emailError, setEmailError] = useState(null);
    const [passwordError, setPasswordError] = useState(null);
    const [deleteError, setDeleteError] = useState(null);
    const [phoneError, setPhoneError] = useState(null);

    // loading states
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingEmail, setSavingEmail] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const [uploadingCover, setUploadingCover] = useState(false);

    // fetch all countries from API for phone codes
    const fetchCountries = async () => {
        try {
            setLoadingCountries(true);
            const response = await fetch('https://countriesnow.space/api/v0.1/countries/codes');
            const data = await response.json();
            if (!data.error) {
                setCountries(data.data || []);
            }
        } catch (err) {
            console.log('Failed to fetch countries:', err);
        } finally {
            setLoadingCountries(false);
        }
    };

    useEffect(() => {
        fetchCountries();

        const fetchProfile = async () => {
            try {
                setLoading(true);
                const response = await userService.getProfile();
                const { user: profileUser, stats: profileStats } = response.data;
                setStats(profileStats);

                setProfileForm({
                    name: profileUser.name || '',
                    bio: profileUser.bio || '',
                    selectedCountry: profileUser.location
                        ? { name: profileUser.location, dial_code: profileUser.phoneCode }
                        : null,
                    selectedCity: profileUser.city || '',
                    website: profileUser.website || '',
                    phone: profileUser.phone || '',
                    phoneCode: profileUser.phoneCode || '',
                    showPhone: profileUser.showPhone !== undefined ? profileUser.showPhone : true,
                    jobTitle: profileUser.jobTitle || '',
                    department: profileUser.department || ''
                });

                // load cities from curated local data
                if (profileUser.location) {
                    const savedCities = citiesByCountry[profileUser.location] || [];
                    setCities(savedCities);
                }
            } catch (err) {
                console.log(err);
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    const showSuccess = () => {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
    };

    // when country changes — use curated cities list + phone code from API
    const handleCountryChange = (countryName) => {
        const country = countries.find((c) => c.name === countryName);
        if (!country) {
            setProfileForm((prev) => ({
                ...prev,
                selectedCountry: null,
                selectedCity: '',
                phoneCode: '',
                phone: ''
            }));
            setCities([]);
            return;
        }

        const phoneCode = country.dial_code?.startsWith('+')
            ? country.dial_code
            : `+${country.dial_code}`;

        // get cities from curated local data — no API call needed
        const countryCities = citiesByCountry[countryName] || [];
        setCities(countryCities);

        setProfileForm((prev) => ({
            ...prev,
            selectedCountry: country,
            selectedCity: '',
            phoneCode,
            phone: ''
        }));
        setPhoneError(null);
    };

    const validatePhone = (phone) => {
        if (!phone) return true;
        const digitsOnly = phone.replace(/\D/g, '');
        return digitsOnly.length >= 7 && digitsOnly.length <= 12;
    };

    const handlePhoneChange = (value) => {
        const cleaned = value.replace(/[^0-9\s\-]/g, '');
        setProfileForm((prev) => ({ ...prev, phone: cleaned }));
        if (!validatePhone(cleaned)) {
            setPhoneError('Phone number must be between 7 and 12 digits');
        } else {
            setPhoneError(null);
        }
    };

    const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
        setUploadingAvatar(true);
        const response = await userService.updateAvatar(file);
        updateUser(response.data.user);
        showSuccess();
    } catch (err) {
        console.log(err);
    } finally {
        setUploadingAvatar(false);
        // reset input so same file can be selected again
        e.target.value = '';
    }
};

    const handleCoverChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
        setUploadingCover(true);
        const response = await userService.updateCoverPhoto(file);
        updateUser(response.data.user);
        showSuccess();
    } catch (err) {
        console.log(err);
    } finally {
        setUploadingCover(false);
        // reset input so same file can be selected again
        e.target.value = '';
    }
};

    const handleRemoveAvatar = async () => {
    try {
        const response = await userService.removeAvatar();
        updateUser(response.data.user);
        showSuccess();
    } catch (err) {
        console.log(err);
    }
};

const handleRemoveCoverPhoto = async () => {
    try {
        const response = await userService.removeCoverPhoto();
        updateUser(response.data.user);
        showSuccess();
    } catch (err) {
        console.log(err);
    }
};

    const handleSaveProfile = async () => {
        setProfileError(null);
        if (phoneError) return;
        try {
            setSavingProfile(true);
            const response = await userService.updateProfile({
                name: profileForm.name,
                bio: profileForm.bio,
                location: profileForm.selectedCountry?.name || '',
                city: profileForm.selectedCity,
                website: profileForm.website,
                phone: profileForm.phone,
                phoneCode: profileForm.phoneCode,
                showPhone: profileForm.showPhone,
                jobTitle: profileForm.jobTitle,
                department: profileForm.department
            });
            updateUser(response.data.user);
            showSuccess();
        } catch (err) {
            setProfileError(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setSavingProfile(false);
        }
    };

    const handleChangeEmail = async () => {
        setEmailError(null);
        try {
            setSavingEmail(true);
            const response = await userService.changeEmail(emailForm);
            updateUser(response.data.user);
            setEmailForm({ newEmail: '', password: '' });
            showSuccess();
        } catch (err) {
            setEmailError(err.response?.data?.message || 'Failed to change email');
        } finally {
            setSavingEmail(false);
        }
    };

    const handleChangePassword = async () => {
        setPasswordError(null);
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordError('New passwords do not match');
            return;
        }
        if (passwordForm.newPassword.length < 6) {
            setPasswordError('Password must be at least 6 characters');
            return;
        }
        try {
            setSavingPassword(true);
            await userService.changePassword({
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword
            });
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
            showSuccess();
        } catch (err) {
            setPasswordError(err.response?.data?.message || 'Failed to change password');
        } finally {
            setSavingPassword(false);
        }
    };

    const handleDeleteAccount = async () => {
        setDeleteError(null);
        try {
            await userService.deleteAccount({ password: deletePassword });
            logout();
            navigate('/login');
        } catch (err) {
            setDeleteError(err.response?.data?.message || 'Failed to delete account');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar title="Profile" />
                <div className="flex items-center justify-center py-32">
                    <p className="text-gray-400">Loading profile...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar title="Profile" />

            {/* Success Toast */}
            {saveSuccess && (
                <div className="fixed top-20 right-6 bg-green-500 text-white px-6 py-3 rounded-xl shadow-lg z-50 flex items-center gap-2 animate-bounce-in">
                    <span>✅</span>
                    <span className="text-sm font-medium">Changes saved successfully!</span>
                </div>
            )}

            <div className="max-w-4xl mx-auto px-8 py-8">

                {/* Cover Photo */}
<div className="relative mb-16">
    <div
    className="w-full h-48 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-600 overflow-hidden cursor-pointer group"
    onClick={() => coverInputRef.current?.click()}
>
    {user?.coverPhoto ? (
        <img
            src={`http://localhost:5000${user.coverPhoto}`}
            alt="Cover"
            className="w-full h-full object-cover"
        />
    ) : null}

    {/* Only show on hover */}
    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition rounded-2xl flex items-center justify-center">
        <span className="text-white text-sm font-bold opacity-0 group-hover:opacity-100 transition">
            {uploadingCover ? '⏳ Uploading...' : '📷 Change Cover'}
        </span>
    </div>
</div>

    {/* Remove cover button — only shows when cover exists */}
    {user?.coverPhoto && (
        <button
            onClick={(e) => {
                e.stopPropagation();
                handleRemoveCoverPhoto();
            }}
            className="absolute top-3 right-3 bg-black bg-opacity-50 text-white text-xs px-3 py-1.5 rounded-lg hover:bg-opacity-70 transition flex items-center gap-1"
        >
            🗑️ Remove Cover
        </button>
    )}

    <input
        ref={coverInputRef}
        type="file"
        accept="image/*"
        onChange={handleCoverChange}
        className="hidden"
    />

    {/* Avatar */}
    <div className="absolute -bottom-12 left-8">
        <div className="relative">
            <div
                className="relative w-24 h-24 cursor-pointer group"
                onClick={() => avatarInputRef.current?.click()}
            >
                <div className="w-24 h-24 rounded-full border-4 border-white shadow-lg overflow-hidden bg-blue-500 flex items-center justify-center">
                    {user?.avatar ? (
                        <img
                            src={`http://localhost:5000${user.avatar}`}
                            alt="Avatar"
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <span className="text-white text-3xl font-bold">
                            {user?.name?.[0]?.toUpperCase()}
                        </span>
                    )}
                </div>
                <div className="absolute inset-0 rounded-full bg-black bg-opacity-0 group-hover:bg-opacity-40 transition flex items-center justify-center">
                    <span className="text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition">
                        {uploadingAvatar ? '⏳' : '📷'}
                    </span>
                </div>
            </div>

            {/* Remove avatar button — only shows when avatar exists */}
            {user?.avatar && (
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveAvatar();
                    }}
                    className="absolute -bottom-1 -right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition shadow-md"
                    title="Remove profile picture"
                >
                    ✕
                </button>
            )}
        </div>
        <input
            ref={avatarInputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            className="hidden"
        />
    </div>
</div>

                {/* Profile Header */}
                <div className="mb-8">
                    <h2 className="text-2xl font-bold text-gray-800">{user?.name}</h2>
                    <p className="text-gray-500 text-sm">{user?.email}</p>

                    {user?.jobTitle && (
                        <p className="text-gray-500 text-sm mt-1">
                            💼 {user.jobTitle}
                            {user?.department && (
                                <span className="text-gray-400"> · {user.department}</span>
                            )}
                        </p>
                    )}

                    {/* Location */}
                    {user?.location && (
                        <p className="text-gray-400 text-sm mt-1">
                            📍 {user.city ? `${user.city}, ${user.location}` : user.location}
                        </p>
                    )}

                    {/* Website */}
                    {user?.website && (
                        <a
                            href={user.website.startsWith('http') ? user.website : `https://${user.website}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-500 text-sm mt-1 flex items-center gap-1 hover:underline w-fit"
                        >
                            🌐 {user.website}
                        </a>
                    )}

                    {/* Phone */}
                    {user?.showPhone && user?.phone && (
                        <p className="text-gray-400 text-sm mt-1">
                            📞 {user.phoneCode} {user.phone}
                        </p>
                    )}

                    {/* Bio */}
                    {user?.bio && (
                        <p className="text-gray-600 text-sm mt-3 max-w-lg leading-relaxed">
                            {user.bio}
                        </p>
                    )}

                    {/* Role + Join Date */}
                    <div className="flex items-center gap-2 mt-3">
                        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">
                            {user?.globalRole}
                        </span>
                        <span className="text-xs text-gray-400">
                            Joined {new Date(user?.createdAt).toLocaleDateString('en-US', {
                                month: 'long',
                                year: 'numeric'
                            })}
                        </span>
                    </div>
                </div>

                {/* Stats Cards */}
                {stats && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        {[
                            { label: 'Projects Created', value: stats.projectsCreated, icon: '📁' },
                            { label: 'Tasks Completed', value: stats.tasksCompleted, icon: '✅' },
                            { label: 'Tasks Assigned', value: stats.tasksAssigned, icon: '📋' },
                            { label: 'Projects Joined', value: stats.projectsMember, icon: '👥' },
                        ].map((stat) => (
                            <div key={stat.label} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 text-center">
                                <span className="text-2xl">{stat.icon}</span>
                                <p className="text-2xl font-bold text-gray-800 mt-1">{stat.value}</p>
                                <p className="text-xs text-gray-400 mt-0.5">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                )}

                {/* Tabs */}
                <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-8">
                    {[
                        { key: 'profile', label: '👤 Profile' },
                        { key: 'account', label: '🔐 Account' },
                        { key: 'danger', label: '⚠️ Danger Zone' },
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                                activeTab === tab.key
                                    ? 'bg-white text-gray-800 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Profile Tab */}
                {activeTab === 'profile' && (
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                        <h3 className="text-lg font-bold text-gray-800 mb-6">Profile Information</h3>

                        {profileError && (
                            <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm mb-4">
                                {profileError}
                            </div>
                        )}

                        <div className="space-y-4">

                            {/* Name */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                <input
                                    type="text"
                                    value={profileForm.name}
                                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                    placeholder="Your full name"
                                />
                            </div>

                            {/* Bio */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Bio
                                    <span className="text-gray-400 font-normal ml-1">({profileForm.bio.length}/160)</span>
                                </label>
                                <textarea
                                    value={profileForm.bio}
                                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                                    maxLength={160}
                                    rows={3}
                                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition resize-none"
                                    placeholder="Tell us about yourself..."
                                />
                            </div>

                            {/* Job Title and Department */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
                                    <input
                                        type="text"
                                        value={profileForm.jobTitle}
                                        onChange={(e) => setProfileForm({ ...profileForm, jobTitle: e.target.value })}
                                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                        placeholder="e.g. Frontend Developer"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                                    <input
                                        type="text"
                                        value={profileForm.department}
                                        onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
                                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                        placeholder="e.g. Engineering"
                                    />
                                </div>
                            </div>

                            {/* Country Selector — from API */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                                <select
                                    value={profileForm.selectedCountry?.name || ''}
                                    onChange={(e) => handleCountryChange(e.target.value)}
                                    disabled={loadingCountries}
                                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition disabled:bg-gray-50"
                                >
                                    <option value="">
                                        {loadingCountries ? 'Loading countries...' : 'Select your country'}
                                    </option>
                                    {countries.map((country) => (
                                        <option key={country.code} value={country.name}>
                                            {country.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* City Selector — from curated local data */}
                            {profileForm.selectedCountry && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                                    <select
                                        value={profileForm.selectedCity}
                                        onChange={(e) => setProfileForm({ ...profileForm, selectedCity: e.target.value })}
                                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                    >
                                        <option value="">Select your city</option>
                                        {cities.map((city) => (
                                            <option key={city} value={city}>{city}</option>
                                        ))}
                                    </select>
                                    {cities.length === 0 && (
                                        <p className="text-gray-400 text-xs mt-1">
                                            No cities available for this country yet
                                        </p>
                                    )}
                                </div>
                            )}

                            {/* Phone Number */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Phone Number
                                    <span className="text-gray-400 font-normal ml-1">(optional)</span>
                                </label>
                                <div className="flex gap-2">
                                    <div className="flex items-center bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-600 min-w-fit">
                                        {profileForm.phoneCode || '+--'}
                                    </div>
                                    <input
                                        type="text"
                                        value={profileForm.phone}
                                        onChange={(e) => handlePhoneChange(e.target.value)}
                                        disabled={!profileForm.selectedCountry}
                                        className={`flex-1 border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 transition ${
                                            phoneError
                                                ? 'border-red-300 focus:ring-red-500'
                                                : 'border-gray-200 focus:ring-blue-500'
                                        } disabled:bg-gray-50 disabled:cursor-not-allowed`}
                                        placeholder={
                                            profileForm.selectedCountry
                                                ? 'Enter your number'
                                                : 'Select a country first'
                                        }
                                    />
                                </div>
                                {phoneError && (
                                    <p className="text-red-500 text-xs mt-1">{phoneError}</p>
                                )}
                                {!profileForm.selectedCountry && (
                                    <p className="text-gray-400 text-xs mt-1">
                                        Please select a country first to enable phone input
                                    </p>
                                )}
                                {/* Show phone toggle */}
                                {profileForm.phone && (
                                    <label className="flex items-center gap-2 mt-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={profileForm.showPhone}
                                            onChange={(e) => setProfileForm({ ...profileForm, showPhone: e.target.checked })}
                                            className="w-4 h-4 rounded accent-blue-500"
                                        />
                                        <span className="text-sm text-gray-600">
                                            Show phone number on my profile
                                        </span>
                                    </label>
                                )}
                            </div>

                            {/* Website */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Website
                                    <span className="text-gray-400 font-normal ml-1">(optional)</span>
                                </label>
                                <input
                                    type="text"
                                    value={profileForm.website}
                                    onChange={(e) => setProfileForm({ ...profileForm, website: e.target.value })}
                                    className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                    placeholder="e.g. https://yourwebsite.com"
                                />
                            </div>
                        </div>

                        <button
                            onClick={handleSaveProfile}
                            disabled={savingProfile || !!phoneError}
                            className="mt-6 w-full bg-blue-600 text-white py-2.5 rounded-xl font-medium hover:bg-blue-700 transition text-sm disabled:opacity-50"
                        >
                            {savingProfile ? 'Saving...' : 'Save Profile'}
                        </button>
                    </div>
                )}

                {/* Account Tab */}
                {activeTab === 'account' && (
                    <div className="space-y-6">

                        {/* Change Email */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-bold text-gray-800 mb-1">Change Email</h3>
                            <p className="text-gray-400 text-sm mb-6">
                                Current email: <span className="font-medium text-gray-600">{user?.email}</span>
                            </p>

                            {emailError && (
                                <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm mb-4">
                                    {emailError}
                                </div>
                            )}

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">New Email</label>
                                    <input
                                        type="email"
                                        value={emailForm.newEmail}
                                        onChange={(e) => setEmailForm({ ...emailForm, newEmail: e.target.value })}
                                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                        placeholder="Enter new email"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                                    <input
                                        type="password"
                                        value={emailForm.password}
                                        onChange={(e) => setEmailForm({ ...emailForm, password: e.target.value })}
                                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                        placeholder="Enter your password to confirm"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={handleChangeEmail}
                                disabled={savingEmail}
                                className="mt-6 w-full bg-blue-600 text-white py-2.5 rounded-xl font-medium hover:bg-blue-700 transition text-sm disabled:opacity-50"
                            >
                                {savingEmail ? 'Updating...' : 'Update Email'}
                            </button>
                        </div>

                        {/* Change Password */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-bold text-gray-800 mb-6">Change Password</h3>

                            {passwordError && (
                                <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm mb-4">
                                    {passwordError}
                                </div>
                            )}

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                                    <input
                                        type="password"
                                        value={passwordForm.currentPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                        placeholder="Enter current password"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                                    <input
                                        type="password"
                                        value={passwordForm.newPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                        placeholder="Enter new password"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                                    <input
                                        type="password"
                                        value={passwordForm.confirmPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                        className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                        placeholder="Confirm new password"
                                    />
                                </div>
                            </div>

                            <button
                                onClick={handleChangePassword}
                                disabled={savingPassword}
                                className="mt-6 w-full bg-blue-600 text-white py-2.5 rounded-xl font-medium hover:bg-blue-700 transition text-sm disabled:opacity-50"
                            >
                                {savingPassword ? 'Updating...' : 'Change Password'}
                            </button>
                        </div>
                    </div>
                )}

                {/* Danger Zone Tab */}
                {activeTab === 'danger' && (
                    <div className="bg-white rounded-2xl shadow-sm border border-red-100 p-6">
                        <h3 className="text-lg font-bold text-red-600 mb-2">⚠️ Danger Zone</h3>
                        <p className="text-gray-500 text-sm mb-6">
                            Once you delete your account, there is no going back. All your projects, tasks, and data will be permanently deleted.
                        </p>

                        {!showDeleteConfirm ? (
                            <button
                                onClick={() => setShowDeleteConfirm(true)}
                                className="w-full bg-red-50 text-red-600 py-2.5 rounded-xl font-medium hover:bg-red-100 transition text-sm border border-red-200"
                            >
                                🗑️ Delete My Account
                            </button>
                        ) : (
                            <div className="space-y-4">
                                <div className="bg-red-50 rounded-xl p-4 border border-red-100">
                                    <p className="text-red-600 text-sm font-medium mb-1">Are you absolutely sure?</p>
                                    <p className="text-red-400 text-xs">
                                        This will permanently delete your account and all associated data.
                                    </p>
                                </div>

                                {deleteError && (
                                    <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm">
                                        {deleteError}
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Enter your password to confirm
                                    </label>
                                    <input
                                        type="password"
                                        value={deletePassword}
                                        onChange={(e) => setDeletePassword(e.target.value)}
                                        className="w-full border border-red-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 transition"
                                        placeholder="Enter your password"
                                    />
                                </div>

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => {
                                            setShowDeleteConfirm(false);
                                            setDeletePassword('');
                                            setDeleteError(null);
                                        }}
                                        className="flex-1 bg-gray-100 text-gray-700 py-2.5 rounded-xl font-medium hover:bg-gray-200 transition text-sm"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleDeleteAccount}
                                        className="flex-1 bg-red-600 text-white py-2.5 rounded-xl font-medium hover:bg-red-700 transition text-sm"
                                    >
                                        Yes, Delete Forever
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}