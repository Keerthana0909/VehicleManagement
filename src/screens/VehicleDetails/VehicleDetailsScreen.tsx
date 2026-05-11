import React from 'react';
import { View, StyleSheet, ActivityIndicator, ScrollView, Image, Dimensions, TouchableOpacity } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { Screen, Typography, Card, Button } from '@components/index';
import { useGetVehicleByIdQuery } from '@api/vehicleApi';
import { theme } from '@theme';
import { RootRouteProp } from '@types/navigation';

const { width } = Dimensions.get('window');

const StatusBadge = ({ status }: { status: string }) => {
  let bgColor = '#10B981';
  let label = status.charAt(0).toUpperCase() + status.slice(1);

  if (status.toLowerCase().includes('maintenance') || status.toLowerCase() === 'expired') {
    bgColor = '#F59E0B';
  } else if (status.toLowerCase().includes('scheduled') || status.toLowerCase() === 'valid') {
    bgColor = '#3B82F6';
  } else if (status.toLowerCase().includes('deactivate') || status.toLowerCase() === 'inactive') {
    bgColor = '#6B7280';
  }

  return (
    <View style={[styles.badgeContainer, { backgroundColor: bgColor }]}>
      <Typography variant="xs" weight="bold" color="#fff">{label}</Typography>
    </View>
  );
};

const InfoRow = ({ label, value }: { label: string; value: string | number | undefined }) => (
  <View style={styles.infoRow}>
    <Typography variant="sm" color={theme.colors.textSecondary}>{label}</Typography>
    <Typography variant="sm" weight="bold" color={theme.colors.text}>{value || 'N/A'}</Typography>
  </View>
);

const VehicleDetailsScreen = () => {
  const route = useRoute<RootRouteProp<'VehicleDetails'>>();
  const navigation = useNavigation();
  const { id } = route.params;
  const { data: vehicle, isLoading, isError, refetch } = useGetVehicleByIdQuery(id);

  if (isLoading) {
    return (
      <Screen style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </Screen>
    );
  }

  if (isError || !vehicle) {
    return (
      <Screen style={styles.centerContainer}>
        <Typography color={theme.colors.error} style={{ marginBottom: theme.spacing.md }}>
          Failed to load vehicle details.
        </Typography>
        <Button title="Retry" onPress={refetch} variant="outline" />
      </Screen>
    );
  }

  const vehicleImages = [
    vehicle.frontViewImage,
    vehicle.rearViewImage,
    vehicle.sideViewImage,
    vehicle.interiorViewImage,
  ].filter(Boolean);

  return (
    <Screen scrollable style={styles.container}>

      {/* Image Gallery */}
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        style={styles.imageGallery}
      >
        {vehicleImages.length > 0 ? (
          vehicleImages.map((img, index) => (
            <Image key={index} source={{ uri: img }} style={styles.galleryImage} />
          ))
        ) : (
          <View style={[styles.galleryImage, styles.imagePlaceholder]}>
            <Typography color={theme.colors.textSecondary}>No Images Available</Typography>
          </View>
        )}
      </ScrollView>

      {/* Main Info Card */}
      <Card style={styles.mainCard}>
        <View style={styles.titleRow}>
          <Typography variant="xl" weight="bold">{vehicle.licensePlate}</Typography>
          <StatusBadge status={vehicle.status} />
        </View>
        <Typography variant="md" color={theme.colors.textSecondary} style={styles.subtitle}>
          {vehicle.brand} {vehicle.model} • {vehicle.year}
        </Typography>

        <View style={styles.divider} />

        <View style={styles.grid}>
          <View style={styles.gridItem}>
            <InfoRow label="Vehicle Type" value={vehicle.vehicleType} />
          </View>
          <View style={styles.gridItem}>
            <InfoRow label="Fuel Type" value={vehicle.fuelType} />
          </View>
          <View style={styles.gridItem}>
            <InfoRow label="Transmission" value={vehicle.transmission} />
          </View>
          <View style={styles.gridItem}>
            <InfoRow label="Seating" value={vehicle.seatingCapacity} />
          </View>
        </View>
      </Card>

      {/* Specifications */}
      <Typography variant="lg" weight="bold" style={styles.sectionTitle}>Specifications</Typography>
      <Card style={styles.specCard}>
        <InfoRow label="Engine Type" value={vehicle.engineType} />
        <InfoRow label="Horsepower" value={vehicle.horsepower ? `${vehicle.horsepower} HP` : 'N/A'} />
        <InfoRow label="Fuel Economy" value={vehicle.fuelEconomy ? `${vehicle.fuelEconomy} MPG` : 'N/A'} />
        <InfoRow label="Chassis Number" value={vehicle.vin} />

        <View style={styles.divider} />

        <View style={styles.dimensionsRow}>
          <View style={styles.dimItem}>
            <Typography variant="xs" color={theme.colors.textSecondary}>Length</Typography>
            <Typography variant="sm" weight="bold">{vehicle.length || 'N/A'}</Typography>
          </View>
          <View style={styles.dimItem}>
            <Typography variant="xs" color={theme.colors.textSecondary}>Width</Typography>
            <Typography variant="sm" weight="bold">{vehicle.width || 'N/A'}</Typography>
          </View>
          <View style={styles.dimItem}>
            <Typography variant="xs" color={theme.colors.textSecondary}>Height</Typography>
            <Typography variant="sm" weight="bold">{vehicle.height || 'N/A'}</Typography>
          </View>
        </View>
      </Card>

      {/* Features */}
      {vehicle.featuresTechnology && (
        <>
          <Typography variant="lg" weight="bold" style={styles.sectionTitle}>Technology & Features</Typography>
          <Card style={styles.specCard}>
            <Typography variant="sm" color={theme.colors.textSecondary} style={{ lineHeight: 20 }}>
              {vehicle.featuresTechnology}
            </Typography>
          </Card>
        </>
      )}

      {/* Documents */}
      <Typography variant="lg" weight="bold" style={styles.sectionTitle}>Documents</Typography>
      {vehicle.documents && vehicle.documents.length > 0 ? (
        vehicle.documents.map((doc) => (
          <Card key={doc.id} style={styles.docCard}>
            <View style={styles.docInfo}>
              <Typography variant="md" weight="bold">{doc.documentName}</Typography>
              <Typography variant="xs" color={theme.colors.textSecondary}>
                Expires: {new Date(doc.expiryDate).toLocaleDateString()}
              </Typography>
            </View>
            <StatusBadge status={doc.status} />
          </Card>
        ))
      ) : (
        <Card style={styles.specCard}>
          <Typography variant="sm" color={theme.colors.textSecondary}>No documents found.</Typography>
        </Card>
      )}

      <View style={{ height: 40 }} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F9FAFB',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
  },
  backButton: {
    padding: 5,
  },
  imageGallery: {
    height: 220,
    backgroundColor: '#E5E7EB',
  },
  galleryImage: {
    width: width - 30,
    height: 220,
    marginHorizontal: 15,
  },
  imagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainCard: {
    margin: 20,
    padding: 20,
    borderRadius: 20,
    marginTop: 30,
    elevation: 5,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  subtitle: {
    marginBottom: 15,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 15,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridItem: {
    width: '50%',
    marginBottom: 15,
  },
  infoRow: {
    marginBottom: 10,
  },
  sectionTitle: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  specCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 15,
  },
  dimensionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dimItem: {
    alignItems: 'center',
    flex: 1,
  },
  docCard: {
    marginHorizontal: 20,
    marginBottom: 10,
    padding: 15,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  docInfo: {
    flex: 1,
  },
  badgeContainer: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  }
});

export default VehicleDetailsScreen;
