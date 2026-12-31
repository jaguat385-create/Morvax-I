#!/usr/bin/env bash
set -e
systemctl enable NetworkManager.service
systemctl enable sddm.service
systemctl enable power-profiles-daemon.service
