export function getUserId(): string {
  let userId = localStorage.getItem('safety_app_user_id');

  if (!userId) {
    userId = `user_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
    localStorage.setItem('safety_app_user_id', userId);
  }

  return userId;
}

export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  return cleaned;
}

export function createWhatsAppLink(phone: string, message: string): string {
  const cleanedPhone = formatPhoneNumber(phone);
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanedPhone}?text=${encodedMessage}`;
}

export function createSMSLink(phone: string, message: string): string {
  const cleanedPhone = formatPhoneNumber(phone);
  const encodedMessage = encodeURIComponent(message);
  return `sms:${cleanedPhone}?body=${encodedMessage}`;
}

export function vibrate(pattern: number | number[] = 200): void {
  if ('vibrate' in navigator) {
    navigator.vibrate(pattern);
  }
}

export async function getCurrentLocation(): Promise<{
  lat: number;
  lng: number;
  address?: string;
  accuracy?: number;
}> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }

    // Use watchPosition for better accuracy, then clear after first accurate reading
    let watchId: number | null = null;
    let bestPosition: GeolocationPosition | null = null;
    let attempts = 0;
    const maxAttempts = 3;

    const options: PositionOptions = {
      enableHighAccuracy: true, // Use GPS for highest accuracy
      timeout: 15000, // Increased timeout for GPS to get accurate fix
      maximumAge: 0, // Always get fresh location
    };

    const checkAccuracy = (position: GeolocationPosition) => {
      attempts++;
      const accuracy = position.coords.accuracy || Infinity;

      // Keep track of best position
      if (!bestPosition || (position.coords.accuracy || Infinity) < (bestPosition.coords.accuracy || Infinity)) {
        bestPosition = position;
      }

      // If accuracy is good (within 20 meters) or we've tried enough times, use it
      if (accuracy <= 20 || attempts >= maxAttempts) {
        if (watchId !== null) {
          navigator.geolocation.clearWatch(watchId);
        }

        // Get reverse geocoded address if possible
        getAddressFromCoordinates(
          position.coords.latitude,
          position.coords.longitude
        ).then((address) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            address,
            accuracy: position.coords.accuracy,
          });
        }).catch(() => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
          });
        });
      }
    };

    // Try getCurrentPosition first (faster)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const accuracy = position.coords.accuracy || Infinity;
        if (accuracy <= 20) {
          // Good accuracy, use it
          getAddressFromCoordinates(
            position.coords.latitude,
            position.coords.longitude
          ).then((address) => {
            resolve({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              address,
              accuracy: position.coords.accuracy,
            });
          }).catch(() => {
            resolve({
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              accuracy: position.coords.accuracy,
            });
          });
        } else {
          // Accuracy not good enough, use watchPosition to improve
          watchId = navigator.geolocation.watchPosition(
            checkAccuracy,
            (error) => {
              if (watchId !== null) {
                navigator.geolocation.clearWatch(watchId);
              }
              // Fallback to best position we got
              if (bestPosition) {
                resolve({
                  lat: bestPosition.coords.latitude,
                  lng: bestPosition.coords.longitude,
                  accuracy: bestPosition.coords.accuracy,
                });
              } else {
                reject(error);
              }
            },
            options
          );

          // Timeout after 15 seconds
          setTimeout(() => {
            if (watchId !== null) {
              navigator.geolocation.clearWatch(watchId);
            }
            if (bestPosition) {
              getAddressFromCoordinates(
                bestPosition.coords.latitude,
                bestPosition.coords.longitude
              ).then((address) => {
                resolve({
                  lat: bestPosition!.coords.latitude,
                  lng: bestPosition!.coords.longitude,
                  address,
                  accuracy: bestPosition!.coords.accuracy,
                });
              }).catch(() => {
                resolve({
                  lat: bestPosition!.coords.latitude,
                  lng: bestPosition!.coords.longitude,
                  accuracy: bestPosition!.coords.accuracy,
                });
              });
            } else {
              reject(new Error('Location timeout'));
            }
          }, 15000);
        }
      },
      (error) => {
        // If getCurrentPosition fails, try watchPosition
        watchId = navigator.geolocation.watchPosition(
          checkAccuracy,
          (watchError) => {
            if (watchId !== null) {
              navigator.geolocation.clearWatch(watchId);
            }
            reject(watchError);
          },
          options
        );

        // Timeout after 15 seconds
        setTimeout(() => {
          if (watchId !== null) {
            navigator.geolocation.clearWatch(watchId);
          }
          if (bestPosition) {
            resolve({
              lat: bestPosition.coords.latitude,
              lng: bestPosition.coords.longitude,
              accuracy: bestPosition.coords.accuracy,
            });
          } else {
            reject(error);
          }
        }, 15000);
      },
      options
    );
  });
}

// Reverse geocoding to get address from coordinates
async function getAddressFromCoordinates(lat: number, lng: number): Promise<string | undefined> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      {
        headers: {
          'User-Agent': 'SafeGuard-SOS-App',
        },
      }
    );

    if (!response.ok) {
      return undefined;
    }

    const data = await response.json();
    if (data.address) {
      const addr = data.address;
      const parts = [];
      if (addr.road) parts.push(addr.road);
      if (addr.house_number) parts.push(addr.house_number);
      if (addr.suburb) parts.push(addr.suburb);
      if (addr.city || addr.town || addr.village) parts.push(addr.city || addr.town || addr.village);
      if (addr.state) parts.push(addr.state);
      if (addr.country) parts.push(addr.country);
      if (addr.postcode) parts.push(addr.postcode);

      return parts.length > 0 ? parts.join(', ') : data.display_name;
    }
    return data.display_name;
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return undefined;
  }
}

export function getGoogleMapsLink(lat: number, lng: number): string {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
