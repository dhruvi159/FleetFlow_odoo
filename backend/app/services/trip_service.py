if cargo_weight > vehicle.max_capacity:
    raise ValueError("Cargo exceeds vehicle capacity")

if driver.license_expiry < date.today():
    raise ValueError("Driver license expired")

if vehicle.status != "Available":
    raise ValueError("Vehicle not available")