import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import {
  pick,
  types,
  isErrorWithCode,
  errorCodes,
} from '@react-native-documents/picker';
import { launchImageLibrary, launchCamera, Asset } from 'react-native-image-picker';
import { Screen, Typography, Input, Button, Card } from '@components/index';
import { vehicleSchema, VehicleFormValues } from '@validations/vehicleSchema';
import { 
  useAddVehicleStep1Mutation, 
  useAddVehicleStep2Mutation, 
  useAddVehicleStep3Mutation, 
  useAddVehicleStep4Mutation, 
  useAddVehicleStep5Mutation 
} from '@api/vehicleApi';
import { theme } from '@theme';

const TOTAL_STEPS = 5;

const AddVehicleScreen = () => {
  const navigation = useNavigation();
  const [currentStep, setCurrentStep] = useState(1);
  const [vehicleId, setVehicleId] = useState<string | null>(null);

  const [addStep1, { isLoading: isStep1Loading }] = useAddVehicleStep1Mutation();
  const [addStep2, { isLoading: isStep2Loading }] = useAddVehicleStep2Mutation();
  const [addStep3, { isLoading: isStep3Loading }] = useAddVehicleStep3Mutation();
  const [addStep4, { isLoading: isStep4Loading }] = useAddVehicleStep4Mutation();
  const [addStep5, { isLoading: isStep5Loading }] = useAddVehicleStep5Mutation();

  const isStepLoading = isStep1Loading || isStep2Loading || isStep3Loading || isStep4Loading || isStep5Loading;

  const [selectedDocImage, setSelectedDocImage] = useState<Asset | null>(null);
  const [photos, setPhotos] = useState<Record<string, Asset>>({});

  const { control, handleSubmit, trigger, getValues, formState: { errors } } = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleSchema),
    mode: 'onChange',
    defaultValues: {
      licensePlate: '',
      vin: '',
      vehicleType: '',
      brand: '',
      model: '',
      year: '',
      color: '',
      fuelType: '',
      engineType: '',
      horsepower: '',
      transmission: '',
      fuelEconomy: '',
      length: '',
      width: '',
      height: '',
      seatingCapacity: '',
      serviceType: undefined,
    }
  });

  const nextStep = async () => {
    let fieldsToValidate: (keyof VehicleFormValues)[] = [];
    if (currentStep === 1) {
      fieldsToValidate = ['licensePlate', 'vin', 'vehicleType', 'brand', 'model', 'year', 'color', 'fuelType'];
    } else if (currentStep === 2) {
      fieldsToValidate = ['engineType', 'horsepower', 'transmission', 'fuelEconomy'];
    }

    const isValid = await trigger(fieldsToValidate);
    if (!isValid) return;

    if (currentStep === 3 && !selectedDocImage) {
      Alert.alert('Required', 'Please select a document image first');
      return;
    }

    if (currentStep === 4 && Object.keys(photos).length === 0) {
      Alert.alert('Required', 'Please add at least one vehicle photo');
      return;
    }

    try {
      if (currentStep === 1) {
        const values = getValues();
        const step1Body = {
          licensePlate: values.licensePlate,
          chassisNumber: values.vin,
          vehicleType: values.vehicleType,
          brand: values.brand,
          model: values.model,
          year: parseInt(values.year),
          color: values.color,
          fuelType: values.fuelType,
        };
        const res = await addStep1(step1Body).unwrap();
        setVehicleId(res.data.vehicleId);
      } else if (currentStep === 2 && vehicleId) {
        const values = getValues();
        const step2Body = {
          engineType: values.engineType,
          horsepower: parseInt(values.horsepower),
          transmission: values.transmission,
          fuelEconomy: parseFloat(values.fuelEconomy),
          featuresTechnology: "Advanced GPS navigation, Bluetooth connectivity, Apple CarPlay",
          length: parseFloat(values.length || '0'),
          width: parseFloat(values.width || '0'),
          height: parseFloat(values.height || '0'),
          seating: parseInt(values.seatingCapacity || '0'),
        };
        await addStep2({ vehicleId, body: step2Body }).unwrap();
      } else if (currentStep === 3 && vehicleId) {
        const formData3 = new FormData();
        formData3.append('documentName', 'Vehicle Registration Certificate');
        formData3.append('issueDate', '2025-01-15');
        formData3.append('expiryDate', '2030-01-15');
        formData3.append('documentImage', {
          uri: selectedDocImage!.uri,
          type: selectedDocImage!.type,
          name: selectedDocImage!.fileName || 'document.jpg',
        } as any);
        await addStep3({ vehicleId, body: formData3 }).unwrap();
      } else if (currentStep === 4 && vehicleId) {
        const formData4 = new FormData();
        Object.keys(photos).forEach(key => {
          const photo = photos[key];
          const apiKey = key.replace(' ', '').charAt(0).toLowerCase() + key.replace(' ', '').slice(1) + 'Image';
          formData4.append(apiKey, {
            uri: photo.uri,
            type: photo.type,
            name: photo.fileName || 'photo.jpg',
          } as any);
        });
        await addStep4({ vehicleId, body: formData4 }).unwrap();
      }

      setCurrentStep(prev => Math.min(prev + 1, TOTAL_STEPS));
    } catch (error: any) {
      console.error('Step Error:', error);
      const errorMessage = error?.data?.message || error?.message || 'Failed to save step information. Please try again.';
      Alert.alert('Error', errorMessage);
      // Allowing to proceed for testing purposes as per user request context
      setCurrentStep(prev => Math.min(prev + 1, TOTAL_STEPS));
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleDocImagePick = () => {
    Alert.alert(
      'Select Document Image',
      'Choose an option',
      [
        {
          text: 'Camera',
          onPress: async () => {
            const result = await launchCamera({ mediaType: 'photo', quality: 0.8 });
            if (result.assets && result.assets.length > 0) {
              setSelectedDocImage(result.assets[0]);
            }
          }
        },
        {
          text: 'Gallery',
          onPress: async () => {
            const result = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
            if (result.assets && result.assets.length > 0) {
              setSelectedDocImage(result.assets[0]);
            }
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handleImagePick = (viewName: string) => {
    Alert.alert(
      'Select Image',
      'Choose an option',
      [
        {
          text: 'Camera',
          onPress: async () => {
            const result = await launchCamera({ mediaType: 'photo', quality: 0.8 });
            if (result.assets && result.assets.length > 0) {
              setPhotos(prev => ({ ...prev, [viewName]: result.assets![0] }));
            }
          }
        },
        {
          text: 'Gallery',
          onPress: async () => {
            const result = await launchImageLibrary({ mediaType: 'photo', quality: 0.8 });
            if (result.assets && result.assets.length > 0) {
              setPhotos(prev => ({ ...prev, [viewName]: result.assets![0] }));
            }
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const onSubmit = async (data: VehicleFormValues) => {
    if (!vehicleId) return;
    try {
      await addStep5({ vehicleId, body: { serviceType: data.serviceType.toLowerCase() } }).unwrap();
      Alert.alert('Success', 'Vehicle added successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error: any) {
      const errorMessage = error?.data?.message || error?.message || 'Failed to finalize vehicle registration';
      Alert.alert('Error', errorMessage);
    }
  };

  const renderStep1 = () => (
    <View>
      <Typography variant="lg" weight="bold" style={styles.stepTitle}>Step 1: Vehicle Information</Typography>
      <Controller
        control={control}
        name="licensePlate"
        render={({ field: { onChange, value } }) => (
          <Input label="License Plate *" value={value} onChangeText={onChange} error={errors.licensePlate?.message} />
        )}
      />
      <Controller
        control={control}
        name="vin"
        render={({ field: { onChange, value } }) => (
          <Input label="VIN/Chassis Number *" value={value} onChangeText={onChange} error={errors.vin?.message} />
        )}
      />
      <Controller
        control={control}
        name="vehicleType"
        render={({ field: { onChange, value } }) => (
          <Input label="Vehicle Type (e.g., Van, SUV) *" value={value} onChangeText={onChange} error={errors.vehicleType?.message} />
        )}
      />
      <Controller
        control={control}
        name="brand"
        render={({ field: { onChange, value } }) => (
          <Input label="Brand *" value={value} onChangeText={onChange} error={errors.brand?.message} />
        )}
      />
      <Controller
        control={control}
        name="model"
        render={({ field: { onChange, value } }) => (
          <Input label="Model *" value={value} onChangeText={onChange} error={errors.model?.message} />
        )}
      />
      <Controller
        control={control}
        name="year"
        render={({ field: { onChange, value } }) => (
          <Input label="Year *" value={value} onChangeText={onChange} keyboardType="numeric" error={errors.year?.message} />
        )}
      />
      <Controller
        control={control}
        name="color"
        render={({ field: { onChange, value } }) => (
          <Input label="Color *" value={value} onChangeText={onChange} error={errors.color?.message} />
        )}
      />
      <Controller
        control={control}
        name="fuelType"
        render={({ field: { onChange, value } }) => (
          <Input label="Fuel Type (e.g., Petrol, Diesel) *" value={value} onChangeText={onChange} error={errors.fuelType?.message} />
        )}
      />
    </View>
  );

  const renderStep2 = () => (
    <View>
      <Typography variant="lg" weight="bold" style={styles.stepTitle}>Step 2: Engine & Performance</Typography>
      <Controller
        control={control}
        name="engineType"
        render={({ field: { onChange, value } }) => (
          <Input label="Engine Type *" value={value} onChangeText={onChange} error={errors.engineType?.message} />
        )}
      />
      <Controller
        control={control}
        name="horsepower"
        render={({ field: { onChange, value } }) => (
          <Input label="Horsepower *" value={value} onChangeText={onChange} keyboardType="numeric" error={errors.horsepower?.message} />
        )}
      />
      <Controller
        control={control}
        name="transmission"
        render={({ field: { onChange, value } }) => (
          <Input label="Transmission *" value={value} onChangeText={onChange} error={errors.transmission?.message} />
        )}
      />
      <Controller
        control={control}
        name="fuelEconomy"
        render={({ field: { onChange, value } }) => (
          <Input label="Fuel Economy *" value={value} onChangeText={onChange} error={errors.fuelEconomy?.message} />
        )}
      />
      <Typography variant="md" weight="bold" style={styles.subTitle}>Dimensions & Capacity</Typography>
      <View style={styles.row}>
        <View style={styles.halfInput}>
          <Controller
            control={control}
            name="length"
            render={({ field: { onChange, value } }) => (
              <Input label="Length" value={value} onChangeText={onChange} />
            )}
          />
        </View>
        <View style={styles.halfInput}>
          <Controller
            control={control}
            name="width"
            render={({ field: { onChange, value } }) => (
              <Input label="Width" value={value} onChangeText={onChange} />
            )}
          />
        </View>
      </View>
      <View style={styles.row}>
        <View style={styles.halfInput}>
          <Controller
            control={control}
            name="height"
            render={({ field: { onChange, value } }) => (
              <Input label="Height" value={value} onChangeText={onChange} />
            )}
          />
        </View>
        <View style={styles.halfInput}>
          <Controller
            control={control}
            name="seatingCapacity"
            render={({ field: { onChange, value } }) => (
              <Input label="Seating" value={value} onChangeText={onChange} keyboardType="numeric" />
            )}
          />
        </View>
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View>
      <Typography variant="lg" weight="bold" style={styles.stepTitle}>Step 3: Document Image Upload</Typography>
      <TouchableOpacity onPress={handleDocImagePick} activeOpacity={0.8}>
        <Card style={styles.uploadCard}>
          {selectedDocImage ? (
            <View style={{ width: '100%', alignItems: 'center' }}>
              <Image source={{ uri: selectedDocImage.uri }} style={styles.docImagePreview} />
              <Button title="Change Image" onPress={handleDocImagePick} variant="outline" style={{ marginTop: theme.spacing.md }} />
            </View>
          ) : (
            <View style={{ alignItems: 'center' }}>
              <Typography variant="md" align="center" color={theme.colors.textSecondary}>Tap to take a photo or select from gallery</Typography>
              <Typography variant="sm" align="center" color={theme.colors.textSecondary}>JPG, PNG (Max 5MB)</Typography>
              <Button title="Select Image" onPress={handleDocImagePick} variant="outline" style={{ marginTop: theme.spacing.md }} />
            </View>
          )}
        </Card>
      </TouchableOpacity>
    </View>
  );

  const renderPhotoCard = (viewName: string) => (
    <Card style={styles.photoCard}>
      <Typography variant="sm" align="center" style={{ marginBottom: theme.spacing.sm }}>{viewName}</Typography>
      {photos[viewName] ? (
        <View style={{ width: '100%', alignItems: 'center' }}>
          <Image source={{ uri: photos[viewName].uri }} style={styles.imagePreview} />
          <Button title="Change" onPress={() => handleImagePick(viewName)} variant="outline" style={styles.photoBtn} />
        </View>
      ) : (
        <Button title="Add" onPress={() => handleImagePick(viewName)} variant="outline" style={styles.photoBtn} />
      )}
    </Card>
  );

  const renderStep4 = () => (
    <View>
      <Typography variant="lg" weight="bold" style={styles.stepTitle}>Step 4: Vehicle Photos Upload</Typography>
      <View style={styles.row}>
        {renderPhotoCard('Front View')}
        {renderPhotoCard('Rear View')}
      </View>
      <View style={styles.row}>
        {renderPhotoCard('Side View')}
        {renderPhotoCard('Interior View')}
      </View>
    </View>
  );

  const renderStep5 = () => (
    <View>
      <Typography variant="lg" weight="bold" style={styles.stepTitle}>Step 5: Service Type Selection</Typography>
      <Controller
        control={control}
        name="serviceType"
        render={({ field: { onChange, value } }) => (
          <View>
            <Button
              title="Delivery"
              variant={value === 'Delivery' ? 'primary' : 'outline'}
              onPress={() => onChange('Delivery')}
              style={styles.serviceBtn}
            />
            <Button
              title="Freight"
              variant={value === 'Freight' ? 'primary' : 'outline'}
              onPress={() => onChange('Freight')}
              style={styles.serviceBtn}
            />
          </View>
        )}
      />
    </View>
  );

  const stepData = [
    { num: 1, title: 'Info' },
    { num: 2, title: 'Engine' },
    { num: 3, title: 'Docs' },
    { num: 4, title: 'Photos' },
    { num: 5, title: 'Final' },
  ];

  return (
    <Screen scrollable style={styles.container}>
      <View style={styles.progressWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.progressContainer}>
          {stepData.map((step) => {
            const isActive = currentStep === step.num;
            const isCompleted = currentStep > step.num;

            return (
              <View
                key={step.num}
                style={[
                  styles.stepPill,
                  isActive && styles.stepPillActive,
                  isCompleted && styles.stepPillCompleted
                ]}
              >
                <Typography
                  variant="xs"
                  weight={isActive ? 'bold' : 'medium'}
                  color={isActive ? theme.colors.surface : (isCompleted ? theme.colors.text : theme.colors.textSecondary)}
                >
                  Step {step.num}: {step.title}
                </Typography>
              </View>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.formContainer}>
        {currentStep === 1 && renderStep1()}
        {currentStep === 2 && renderStep2()}
        {currentStep === 3 && renderStep3()}
        {currentStep === 4 && renderStep4()}
        {currentStep === 5 && renderStep5()}
      </View>

      <View style={styles.footer}>
        <Button
          title="Previous"
          variant="outline"
          onPress={prevStep}
          disabled={currentStep === 1 || isStepLoading}
          style={styles.footerBtn}
        />
        {currentStep < TOTAL_STEPS ? (
          <Button
            title={isStepLoading ? "Saving..." : "Next"}
            onPress={nextStep}
            disabled={isStepLoading}
            style={styles.footerBtn}
          />
        ) : (
          <Button
            title={isStepLoading ? "Submitting..." : "Submit"}
            onPress={handleSubmit(onSubmit)}
            loading={isStepLoading}
            style={styles.footerBtn}
          />
        )}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 15,
    backgroundColor: '#fff',
  },
  progressWrapper: {
    marginHorizontal: -15,
    marginBottom: 20,
    paddingTop: 10,
  },
  progressContainer: {
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },
  stepPill: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginRight: 8,
    backgroundColor: '#FFFFFF',
  },
  stepPillActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  stepPillCompleted: {
    borderColor: theme.colors.primary,
    backgroundColor: '#FFF4F0',
  },
  stepTitle: {
    marginBottom: 20,
  },
  subTitle: {
    marginTop: 15,
    marginBottom: 15,
  },
  formContainer: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfInput: {
    width: '48%',
  },
  uploadCard: {
    borderStyle: 'dashed',
    alignItems: 'center',
    paddingVertical: 30,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  photoCard: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 15,
  },
  photoBtn: {
    marginTop: 8,
    paddingVertical: 5,
    width: '100%',
  },
  imagePreview: {
    width: '100%',
    height: 80,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  docImagePreview: {
    width: '100%',
    height: 150,
    borderRadius: 8,
    resizeMode: 'contain',
  },
  serviceBtn: {
    marginBottom: 15,
    justifyContent: 'flex-start',
    paddingHorizontal: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingBottom: 40,
  },
  footerBtn: {
    width: '48%',
  }
});

export default AddVehicleScreen;
