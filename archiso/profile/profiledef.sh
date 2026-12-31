#!/usr/bin/env bash
iso_name="morvax"
iso_label="MORVAX_$(date +%Y%m)"
iso_publisher="Morvax Project"
iso_application="Morvax I Gaming OS (experimental)"
iso_version="0.1.0"
install_dir="morvax"
buildmodes=('iso')
bootmodes=('bios.syslinux' 'uefi-x64.grub')
arch="x86_64"
pacman_conf="pacman.conf"
airootfs_image_type="squashfs"
file_permissions=(
  ["/etc/shadow"]="0:0:400"
  ["/root"]="0:0:750"
  ["/usr/local/bin/morvax-boost"]="0:0:755"
)
