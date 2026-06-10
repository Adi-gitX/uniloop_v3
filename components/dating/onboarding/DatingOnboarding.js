import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity, Text, Animated } from 'react-native';
import { Icon } from 'react-native-paper';
import OnboardingWelcome from './OnboardingWelcome';
import OnboardingName from './OnboardingName';
import OnboardingPassions from './OnboardingPassions';
import OnboardingPhotos from './OnboardingPhotos';
import { apiFetch } from '../../../src/services/api';

const STEPS = {
    WELCOME: 0,
    NAME: 1,
    PASSIONS: 2,
    PHOTOS: 3
};

const DatingOnboarding = ({ onComplete, onBack }) => {
    const [step, setStep] = useState(STEPS.WELCOME);
    const [data, setData] = useState({
        name: '', // We might sync this with user profile later
        passions: [],
        photos: [],
        bio: '',
        gender: 'MALE', // Defaults
        preference: 'FEMALE'
    });
    const [loading, setLoading] = useState(false);

    const updateData = (key, value) => {
        setData(prev => ({ ...prev, [key]: value }));
    };

    const handleNext = async () => {
        if (step === STEPS.PHOTOS) {
            // Complete onboarding
            setLoading(true);
            try {
                // Save profile
                const res = await apiFetch('/dating/profile', {
                    method: 'POST',
                    body: JSON.stringify({
                        bio: data.bio || "New to Uniloop Dating", // Default bio if empty
                        gender: data.gender,
                        preference: data.preference,
                        passions: data.passions,
                        photos: data.photos
                    })
                });

                if (res.ok) {
                    onComplete();
                } else {
                    alert("Failed to save profile. Please try again.");
                }
            } catch (e) {
                console.error(e);
                alert("An error occurred.");
            } finally {
                setLoading(false);
            }
        } else {
            setStep(prev => prev + 1);
        }
    };

    const handleBack = () => {
        if (step > STEPS.WELCOME) {
            setStep(prev => prev - 1);
        }
    };

    const renderStep = () => {
        switch (step) {
            case STEPS.WELCOME:
                return <OnboardingWelcome onNext={handleNext} onBack={onBack} />;
            case STEPS.NAME:
                return <OnboardingName value={data.name} onChange={(val) => updateData('name', val)} onNext={handleNext} />;
            case STEPS.PASSIONS:
                return <OnboardingPassions selected={data.passions} onChange={(val) => updateData('passions', val)} onNext={handleNext} />;
            case STEPS.PHOTOS:
                return <OnboardingPhotos photos={data.photos} onChange={(val) => updateData('photos', val)} onNext={handleNext} loading={loading} />;
            default:
                return null;
        }
    };

    return (
        <View style={styles.container}>
            {/* Progress Bar */}
            {step > STEPS.WELCOME && (
                <View style={styles.header}>
                    <TouchableOpacity onPress={handleBack} style={styles.backButton}>
                        <Icon source="chevron-left" size={32} color="#AAA" />
                    </TouchableOpacity>
                    <View style={styles.progressBar}>
                        <View style={[styles.progressFill, { width: `${(step / 3) * 100}%` }]} />
                    </View>
                    <View style={{ width: 32 }} />
                </View>
            )}

            <View style={styles.content}>
                {renderStep()}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFF'
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        height: 50
    },
    backButton: {
        padding: 4
    },
    progressBar: {
        flex: 1,
        height: 4,
        backgroundColor: '#E0E0E0',
        borderRadius: 2,
        marginHorizontal: 16,
        overflow: 'hidden'
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#007AFF'
    },
    content: {
        flex: 1
    }
});

export default DatingOnboarding;
