import React, { useState } from 'react';
import { View, StyleSheet, ActivityIndicator, FlatList, TouchableOpacity, Image, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Screen, Typography, Card, Button } from '@components/index';
import { useGetVehiclesQuery } from '@api/vehicleApi';
import { theme } from '@theme';
import { Vehicle } from '@types/vehicle';
import { RootNavigationProp } from '@types/navigation';

const { width } = Dimensions.get('window');

const VehicleListingScreen = () => {
  const navigation = useNavigation<RootNavigationProp>();
  const [page, setPage] = useState(1);
  const limit = 10;
  const [activeTab, setActiveTab] = useState('Vehicle Management');

  const { data, isLoading, isError, refetch, isFetching } = useGetVehiclesQuery({ page, limit });

  const vehicles = data?.vehicles || [];
  const pagination = data?.pagination;

  const handleAddVehicle = () => {
    navigation.navigate('AddVehicle');
  };

  const handleViewDetails = (id: string) => {
    navigation.navigate('VehicleDetails', { id });
  };

  const handleNextPage = () => {
    if (pagination && page < pagination.pages) {
      setPage(prev => prev + 1);
    }
  };

  const handlePrevPage = () => {
    if (page > 1) {
      setPage(prev => prev - 1);
    }
  };

  const tabs = ['Vehicle Management', 'Inspections', 'Issues management'];

  const renderVehicleCard = ({ item }: { item: Vehicle }) => (
    <Card style={styles.card}>
      <View style={styles.cardRow}>
        <View style={styles.imageContainer}>
          {item.frontViewImage ? (
            <Image source={{ uri: item.frontViewImage }} style={styles.vehicleImage} />
          ) : (
            <View style={styles.placeholderImage}>
              <Typography variant="xs" color={theme.colors.textSecondary}>No Image</Typography>
            </View>
          )}
        </View>

        <View style={styles.infoContainer}>
          <View style={styles.cardHeader}>
            <Typography variant="md" weight="bold">{item.brand} {item.model}</Typography>
            <View style={[styles.statusBadge, { backgroundColor: item.status === 'active' ? '#10B981' : '#F59E0B' }]}>
              <Typography variant="xs" weight="bold" color="#fff" style={{ textTransform: 'uppercase' }}>
                {item.status}
              </Typography>
            </View>
          </View>

          <Typography variant="sm" color={theme.colors.textSecondary} style={styles.plateText}>
            {item.licensePlate} • {item.vehicleType}
          </Typography>

          <View style={styles.specsRow}>
            <View style={styles.specItem}>
              <Typography variant="xs" color={theme.colors.textSecondary}>Fuel</Typography>
              <Typography variant="xs" weight="bold">{item.fuelType}</Typography>
            </View>
            <View style={styles.specItem}>
              <Typography variant="xs" color={theme.colors.textSecondary}>Year</Typography>
              <Typography variant="xs" weight="bold">{item.year}</Typography>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.outlineBtn}>
          <Typography variant="xs" weight="bold" color={theme.colors.primary}>Create Geofence</Typography>
        </TouchableOpacity>
        <TouchableOpacity style={styles.outlineBtn}>
          <Typography variant="xs" weight="bold" color={theme.colors.primary}>Edit info</Typography>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => handleViewDetails(item.id)}
        >
          <Typography variant="xs" weight="bold" color="#fff">View Details</Typography>
        </TouchableOpacity>
      </View>
    </Card>
  );

  const ListHeader = () => (
    <View style={styles.header}>
      <Typography variant="h2" weight="bold" style={styles.headerTitle}>Vehicles</Typography>

      <View style={styles.tabsWrapper}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab}
            activeOpacity={0.7}
            style={[styles.tabButton, activeTab === tab && styles.tabButtonActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Typography
              variant="xs"
              weight="bold"
              align="center"
              color={activeTab === tab ? '#fff' : theme.colors.textSecondary}
              style={styles.tabText}
            >
              {tab}
            </Typography>
          </TouchableOpacity>
        ))}
      </View>

      <Button
        title="+ Add New Vehicle"
        onPress={handleAddVehicle}
        style={styles.mainAddButton}
      />

      <Typography variant="lg" weight="bold" style={styles.sectionTitle}>Registered Vehicles</Typography>
    </View>
  );

  if (isLoading && !isFetching) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <Screen style={styles.container}>
      <FlatList
        data={vehicles}
        keyExtractor={(item) => item.id}
        renderItem={renderVehicleCard}
        ListHeaderComponent={ListHeader}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          pagination ? (
            <View style={styles.paginationContainer}>
              <Button
                title="Prev"
                onPress={handlePrevPage}
                disabled={page === 1 || isFetching}
                variant="outline"
                style={styles.pageBtn}
              />
              <Typography variant="sm" weight="bold">
                {page} / {pagination.pages || 1}
              </Typography>
              <Button
                title="Next"
                onPress={handleNextPage}
                disabled={page === (pagination.pages || 1) || isFetching}
                style={styles.pageBtn}

              />
            </View>
          ) : null
        }
        onRefresh={refetch}
        refreshing={isFetching}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  headerTitle: {
    fontSize: 28,
    marginBottom: 20,
    color: '#111827',
  },
  tabsWrapper: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 16,
    padding: 4,
    marginBottom: 24,
    height: 48,
    alignItems: 'center',
  },
  tabButton: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  tabButtonActive: {
    backgroundColor: theme.colors.primary,
    shadowColor: theme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  tabText: {
    paddingHorizontal: 4,
    textAlign: 'center',
  },
  mainAddButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 14,
    height: 56,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 16,
    color: '#374151',
  },
  listContent: {
    paddingBottom: 40,
  },
  card: {
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 16,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  cardRow: {
    flexDirection: 'row',
  },
  imageContainer: {
    width: 100,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    overflow: 'hidden',
  },
  vehicleImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContainer: {
    flex: 1,
    marginLeft: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  plateText: {
    marginTop: 4,
    marginBottom: 8,
  },
  specsRow: {
    flexDirection: 'row',
  },
  specItem: {
    marginRight: 16,
  },
  actionRow: {
    flexDirection: 'row',
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 16,
  },
  outlineBtn: {
    borderWidth: 1,
    borderColor: theme.colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    flex: 1,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  pageBtn: {

  }
});

export default VehicleListingScreen;
