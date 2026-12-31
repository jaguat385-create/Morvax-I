#!/usr/bin/env bash
set -euo pipefail

# Create the live desktop account while building the image.
systemd-sysusers /etc/sysusers.d/morvax.conf

# Ensure the account owns its home directory and desktop launcher.
install -d -o morvax -g wheel -m 0750 /home/morvax/Desktop
chown -R morvax:wheel /home/morvax
chmod 0755 /usr/local/bin/morvax-boost /usr/local/bin/morvax-cloud
chmod 0440 /etc/sudoers.d/10-morvax-wheel
visudo -cf /etc/sudoers.d/10-morvax-wheel

# Enable the computer's core desktop and hardware services.
systemctl enable NetworkManager.service
systemctl enable sddm.service
systemctl enable power-profiles-daemon.service
